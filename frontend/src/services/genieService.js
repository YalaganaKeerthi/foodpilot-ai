
import { getCurrentUser } from './authService'
import api, { API_BASE_URL } from './api'
import { getRecommendationPreferences, rankRecommendations, recommendationExplanation } from '../utils/recommendationPreferences'
import {
  notifyCartChanged,
} from '../utils/cartEvents'

import {
  callMCPTool,
  listMCPTools,
} from './mcpService'


const TOOL_DESCRIPTIONS = {
  get_user_profile: 'Retrieve user preferences',
  search_restaurants: 'Find available restaurants',
  get_menu: 'Retrieve restaurant menu',
  search_food: 'Find food matching user preferences',
  add_to_cart: 'Add a selected dish to cart',
  view_cart: 'Retrieve shopping cart',
  preview_order: 'Prepare order for confirmation',
  place_order: 'Place explicitly confirmed order',
  track_order: 'Retrieve order status',
  cancel_order: 'Cancel explicitly confirmed order',
}


// Stream actual interpretation progress. Do not expose unvalidated model JSON.
export async function interpretMessage(message, conversation = {}, onProgress = () => {}) {
  const cleanMessage = message.trim()
  if (!cleanMessage) throw new Error('Please enter a message')

  const payload = {
    message: cleanMessage,
    history: Array.isArray(conversation.history) ? conversation.history.slice(-6) : [],
    latest_order_id: conversation.latestOrderId || null,
  }

  const token = sessionStorage.getItem('foodpilot_access_token')
  const headers = {
    Accept: 'application/x-ndjson',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 75000)
  try {
    const response = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/genie/interpret/stream`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    // Compatibility while the older backend revision is still deployed.
    if (response.status === 404 || response.status === 405) {
      onProgress('Interpreting your request')
      const fallback = await api.post('/api/genie/interpret', payload)
      if (fallback.data?.status !== 'success' || !fallback.data?.intent?.intent) {
        throw new Error('Unable to interpret your request')
      }
      return fallback.data.intent
    }
    if (response.status === 401) sessionStorage.removeItem('foodpilot_access_token')
    if (!response.ok || !response.body) throw new Error(`Genie request failed (${response.status})`)

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let finalIntent = null

    function consume(line) {
      if (!line.trim()) return
      const event = JSON.parse(line)
      if (event.type === 'stage') onProgress('Interpreting your request')
      if (event.type === 'progress') onProgress(`Reading the AI response · ${Number(event.chunks) || 0} chunks received`)
      if (event.type === 'error') throw new Error(event.message || 'Genie interpretation failed')
      if (event.type === 'intent' && event.intent?.intent) finalIntent = event.intent
    }

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        if (buffer.length > 100000) throw new Error('Invalid response stream')
        const lines = buffer.split('\n')
        buffer = lines.pop()
        lines.forEach(consume)
      }
      buffer += decoder.decode()
      if (buffer.trim()) consume(buffer)
    } finally {
      await reader.cancel().catch(() => {})
      reader.releaseLock()
    }
    if (!finalIntent) throw new Error('No validated intent received')
    return finalIntent
  } finally {
    clearTimeout(timeout)
  }
}

// Retrieve available MCP tools

export async function getGenieTools() {
  return listMCPTools()
}


// Execute and record an actual MCP tool call

export async function executeGenieTool(
  toolName,
  args = {}
) {
  const startedAt = new Date().toISOString()
  const startTime = performance.now()

  const execution = {
    id: crypto.randomUUID(),
    name: toolName,
    tool: toolName,
    description:
      TOOL_DESCRIPTIONS[toolName] || toolName,
    arguments: args,
    timestamp: startedAt,
  }

  try {
    const result = await callMCPTool(
      toolName,
      args
    )
    // Synchronize the frontend cart after MCP mutations.
    if (
      toolName === 'add_to_cart' ||
      toolName === 'place_order'
    ) {
      notifyCartChanged()
    }
    return {
      ...execution,
      status: 'success',
      result,
      duration_ms: Math.round(
        performance.now() - startTime
      ),
    }
  } catch (error) {
    const detail =
      error.response?.data?.detail ||
      error.message ||
      'MCP execution failed'

    return {
      ...execution,
      status: 'error',
      error:
        typeof detail === 'string'
          ? detail
          : JSON.stringify(detail),
      duration_ms: Math.round(
        performance.now() - startTime
      ),
    }
  }
}


// Remove empty optional tool arguments

function cleanArguments(args) {
  return Object.fromEntries(
    Object.entries(args).filter(
      ([, value]) =>
        value !== null &&
        value !== undefined &&
        value !== ''
    )
  )
}


// Convert interpreted intents into permitted tool calls

export function buildGenieToolCall(intent) {
  switch (intent.intent) {
    case 'search_food':
      return {
        name: 'search_food',
        arguments: cleanArguments({
          cuisine: intent.cuisine,
          dish_name: intent.dish_name?.trim(),
          max_price: intent.max_price,
          max_eta: intent.max_eta,
          min_rating: intent.min_rating,
          min_spice: intent.min_spice,
          limit: 12,
        }),
      }

    case 'search_restaurants':
      return {
        name: 'search_restaurants',
        arguments: cleanArguments({
          cuisine: intent.cuisine,
          min_rating: intent.min_rating,
          limit: 12,
        }),
      }

    case 'get_user_profile':
      return {
        name: 'get_user_profile',
        arguments: {},
      }

    case 'view_cart':
      return {
        name: 'view_cart',
        arguments: {},
      }

    case 'track_order':
      if (!intent.order_id) {
        return null
      }

      return {
        name: 'track_order',
        arguments: {
          order_id: intent.order_id,
        },
      }

    default:
      return null
  }
}


// Normalize actual food search results

export function normalizeSearchDishes(result) {
  if (!Array.isArray(result?.results)) {
    throw new Error('Invalid food search response')
  }

  return result.results
    .filter(dish => dish.id && dish.name)
    .map(dish => ({
      ...dish,

      dish_id: dish.id,

      safety: {
        allowed:
          dish.is_open === true &&
          Array.isArray(dish.allergens) &&
          Array.isArray(dish.match_reasons) &&
          dish.match_reasons.includes(
            'Matches your dietary preference'
          ) &&
          dish.match_reasons.includes(
            'No listed allergen conflicts'
          ),

        reasons: dish.match_reasons || [],
      },
    }))
}


// Generate live Genie responses

export async function generateGenieResponse(message, conversation = {}, onProgress = () => {}) {
  const recommendationPreferences = getRecommendationPreferences()
  const intent = await interpretMessage(message, conversation, onProgress)
  onProgress('Validated request · selecting the appropriate MCP tool')

  const executions = []

  const response = {
    content: '',
    dishes: [],
    executions,
    budget: null,
    intent: intent.intent,
    preview: null,
    tracking: null,
  }


  // Prepare an order without placing it.

  if (intent.intent === 'preview_order') {
    const user = await getCurrentUser()

    const address = (
      intent.delivery_address ||
      user.address ||
      ''
    ).trim()

    if (!address || address.length > 500) {
      response.content =
        'Please provide a valid delivery address before ordering.'

      return response
    }

    onProgress('Running MCP tool: preview_order')
    const execution = await executeGenieTool(
      'preview_order',
      {
        delivery_address: address,
      }
    )

    executions.push(execution)

    if (execution.status !== 'success') {
      response.content =
        'Unable to prepare your order. Check your cart, budget and dietary preferences.'

      return response
    }

    if (
      execution.result?.status !==
        'AWAITING_CONFIRMATION' ||
      !execution.result?.confirmation_id ||
      execution.result?.order_placed !== false
    ) {
      response.content =
        'Unable to verify the order preview.'

      return response
    }

    response.preview = execution.result

    response.content =
      'Your order preview is ready. Please review the details and explicitly confirm your order.'

    return response
  }


  // Retrieve order details before cancellation.

  if (intent.intent === 'cancel_order') {
    if (!intent.order_id) {
      response.content =
        'Please provide the order ID you want to cancel.'

      return response
    }

    onProgress('Running MCP tool: track_order')
    const execution = await executeGenieTool(
      'track_order',
      {
        order_id: intent.order_id,
      }
    )

    executions.push(execution)

    if (execution.status !== 'success') {
      response.content =
        'Unable to retrieve the requested order.'

      return response
    }

    response.tracking = execution.result

    response.content =
      execution.result.status === 'PLACED'
        ? 'Review this order and explicitly confirm cancellation using the button below.'
        : 'This order is not currently eligible for cancellation.'

    return response
  }


  // Build permitted MCP tool call.

  const toolCall = buildGenieToolCall(intent)

  if (!toolCall) {
    switch (intent.intent) {
      case 'add_to_cart':
        response.content =
          'Please select Add to Cart on a recommended dish.'
        break

      case 'track_order':
        response.content =
          'Please provide your order ID.'
        break

      default:
        response.content =
          intent.reply ||
          'I can help you find food, explore restaurants and manage orders.'
    }

    return response
  }


  // Execute the selected MCP tool.

  onProgress(`Running MCP tool: ${toolCall.name}`)
  const execution = await executeGenieTool(
    toolCall.name,
    toolCall.arguments
  )

  executions.push(execution)

  if (execution.status !== 'success') {
    response.content =
      'I could not complete your request. Please try again.'

    return response
  }

  const result = execution.result


  // Process actual tool results.

  switch (intent.intent) {

    case 'search_food': {
      const dishes = normalizeSearchDishes(result)
        .filter(dish => dish.safety.allowed)

      response.dishes = rankRecommendations(dishes, recommendationPreferences.recommendationMode).slice(0, 12)

      response.budget =
        intent.max_price ?? result.budget

      response.content = response.dishes.length
        ? `I found ${response.dishes.length} food options matching your saved preferences and requested filters. Review the declared allergens before ordering.`
        : 'No matching dishes were found in the returned search results. Try adjusting your search.'

      if (response.dishes.length && recommendationPreferences.showRecommendationReasons) {
        response.content += '\n\n' + recommendationExplanation(response.dishes, recommendationPreferences.recommendationMode)
      }

      break
    }


    case 'search_restaurants': {
      const restaurants = result.restaurants || []

      response.content = restaurants.length
        ? restaurants.map(restaurant =>
            `${restaurant.name} — ${restaurant.cuisine}, Rating: ${restaurant.rating}/5`
          ).join('\n\n')
        : 'No matching restaurants were found.'

      break
    }


    case 'get_user_profile':
      response.content = [
        `Name: ${result.name}`,
        `City: ${result.city}`,
        `Diet: ${result.diet}`,
        `Allergens: ${result.allergens?.join(', ') || 'None specified'}`,
        `Budget: ₹${result.budget}`,
      ].join('\n\n')

      break


    case 'view_cart':
      response.content = result.items?.length
        ? [
            ...result.items.map(item =>
              `${item.name} × ${item.quantity} — ₹${item.subtotal}`
            ),
            `Total: ₹${result.total}`,
            `Estimated delivery: ${result.eta_minutes} minutes`,
          ].join('\n\n')
        : 'Your cart is currently empty.'

      break


    case 'track_order':
      response.tracking = result

      response.content =
        'Here is the latest recorded status of your order.'

      break


    default:
      response.content =
        'Your request has been processed.'
  }

  return response
}
