
import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react'

import {
  generateGenieResponse,
  executeGenieTool,
} from '../services/genieService'
import { useAuth } from './useAuth'
import { getFoodContinuation } from '../utils/foodContinuation'
import { resolveGenieLanguage, resolveActionLanguage, genieText, localizeActionMessage } from '../utils/genieLanguage'

function createMessage(role, content, extra = {}) {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date().toISOString(),
    ...extra,
  }
}

// Retrieve the latest known order from chat history.

function getLatestOrderId(messages) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i]

    if (
      message.order?.order_placed === true &&
      message.order?.order_id
    ) {
      return message.order.order_id
    }

    if (message.tracking?.order_id) {
      return message.tracking.order_id
    }
  }

  return null
}
// Send only bounded recent text, plus the last actual order ID. Never send
// tokens, actionable preview IDs, complete execution logs or model instructions.
function getConversationContext(messages) {
  const history = messages
    .filter(item => (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string' && item.content.trim())
    .slice(-6)
    .map(item => ({ role: item.role, content: item.content.slice(0, 500) }))
  return {
    history,
    latestOrderId: getLatestOrderId(messages),
    foodContinuation: getFoodContinuation(messages),
  }
}

function getActivePreview(messages) {
  const last = messages[messages.length - 1]
  const preview = last?.role === 'assistant' ? last.preview : null
  return preview?.status === 'AWAITING_CONFIRMATION' &&
    preview?.order_placed === false &&
    typeof preview.confirmation_id === 'string' &&
    preview.confirmation_id ? preview : null
}

function confirmationChoice(message) {
  const normalized = message.toLowerCase().trim().replace(/[.!?]+$/, '')
  if (/^(అవును|అవును నిర్ధారించండి|ఆర్డర్ నిర్ధారించండి|हाँ|हां|हाँ पुष्टि करें|ऑर्डर की पुष्टि करें|yes|yes,? confirm|yes,? confirm (my|the) order|yes,? place (my|the) order|confirm (my|the) order|place my order)$/.test(normalized)) return 'yes'
  if (/^(లేదు|వద్దు|నहीं|नही|no|no,? thanks|do not place (my|the) order|don't place (my|the) order)$/.test(normalized)) return 'no'
  return null
}

function useConversation() {
  const { user } = useAuth()

  const storageKey = user?.id
    ? `foodpilot_chat_${user.id}`
    : null

  const [messages, setMessages] = useState(() => {
    if (!storageKey) return []

    try {
      const saved = sessionStorage.getItem(storageKey)
      const parsed = saved ? JSON.parse(saved) : []

      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')

  const requestVersion = useRef(0)
  const pendingRequest = useRef(false)
  const pendingMutation = useRef(false)
  // Preserve chat history during navigation.
  useEffect(() => {
    if (!storageKey) return

    try {
      const history = messages.map(message => {
        const saved = { ...message }

      // Do not restore actionable order previews.
        delete saved.preview

        return saved
      })

      sessionStorage.setItem(
        storageKey,
        JSON.stringify(history)
      )
    } catch {
    // Continue if browser storage is unavailable.
    }
  }, [messages, storageKey])

  useEffect(() => {
    return () => {
      requestVersion.current += 1
      pendingRequest.current = false
    }
  }, [])


  // Send natural-language messages.

  const sendMessage = useCallback(async (content) => {
    const message = content.trim()
    const language = resolveGenieLanguage(message)
    const tr = (key) => genieText(language,key)

    if (
      !message ||
      pendingRequest.current ||
      pendingMutation.current
    ) {
      return
    }

    const version = ++requestVersion.current

    pendingRequest.current = true

    setError('')
    setProgress('Interpreting your request')
    setIsLoading(true)

    setMessages(previous => [
      ...previous,
      createMessage('user', message, { language }),
    ])

    try {
      const activePreview = getActivePreview(messages)
      const choice = activePreview ? confirmationChoice(message) : null
      let response
      let clearPreview = false

      if (choice === 'no') {
        response = { content: tr('notPlaced'), executions: [] }
        clearPreview = true
      } else if (choice === 'yes') {
        if (activePreview.requires_extra_confirmation === true ||
            activePreview.cart?.requires_extra_confirmation === true) {
          response = { content: tr('extra'), executions: [] }
        } else {
          setProgress('Submitting your explicitly confirmed order')
          const execution = await executeGenieTool('place_order', {
            confirmation_id: activePreview.confirmation_id,
            confirmed: true,
            extra_confirmed: false,
          })
          const placed = execution.status === 'success' && execution.result?.order_placed === true
          response = {
            content: placed
              ? tr('placed')
              : tr('placeUnverified'),
            executions: [execution],
            order: placed ? execution.result : null,
          }
          clearPreview = placed
        }
      } else {
        response = await generateGenieResponse(
          message,
          getConversationContext(messages),
          next => {
            if (version === requestVersion.current) setProgress(next)
          }
        )
      }

      if (version !== requestVersion.current) {
        return
      }

      setMessages(previous => [
        ...previous.map(item => {
          if (clearPreview && item.preview?.confirmation_id === activePreview?.confirmation_id) {
            const updated = { ...item }
            delete updated.preview
            return updated
          }
          return item
        }),

        createMessage(
          'assistant',
          response.content,
          {
            language: response.language || language,
            foodContinuation: response.foodContinuation,
            searchSummary: response.searchSummary,
            restaurants: response.restaurants,
            dishes: response.dishes,
            executions: response.executions,
            budget: response.budget,
            intent: response.intent,
            preview: response.preview,
            order: response.order,
            tracking: response.tracking,
          }
        ),
      ])
    } catch {
      if (version === requestVersion.current) {
        setError(
          tr('chatError')
        )
      }
    } finally {
      if (version === requestVersion.current) {
        pendingRequest.current = false
        setProgress('')
        setIsLoading(false)
      }
    }
  }, [messages])


  // Execute a user-triggered MCP operation.

  const runAction = useCallback(async (
    toolName,
    args,
    successMessage,
    extra = () => ({})
  ) => {

    if (
      pendingMutation.current ||
      pendingRequest.current
    ) {
      throw new Error(
        'Please wait for the current request to finish'
      )
    }

    const version = requestVersion.current
    const language = resolveActionLanguage(messages)

    pendingMutation.current = true
    setProgress(`Running MCP tool: ${toolName}`)
    setIsLoading(true)
    setError('')

    try {
      const execution = await executeGenieTool(
        toolName,
        args
      )

      const successful =
        execution.status === 'success'

      if (version === requestVersion.current) {
        setMessages(previous => [
          ...previous,

          createMessage(
            'assistant',
            successful
              ? localizeActionMessage(language, successMessage)
              : genieText(language,'actionFailed'),
            {
              language,
              executions: [execution],

              ...(successful
                ? extra(execution.result)
                : {}),
            }
          ),
        ])
      }

      if (!successful) {
        throw new Error(
          'MCP operation failed'
        )
      }

      return execution.result

    } finally {
      pendingMutation.current = false
      if (version === requestVersion.current) {
        setProgress('')
        setIsLoading(false)
      }
    }

  }, [messages])


  // Add a selected dish to cart.

  const addDishToCart = useCallback(async (dish) => {
    if (!dish.dish_id || !dish.safety?.allowed) {
      throw new Error(
        'Dish safety validation required'
      )
    }

    return runAction(
      'add_to_cart',
      {
        dish_id: dish.dish_id,
        quantity: 1,
      },
      `${dish.name} has been added to your cart.`
    )
  }, [runAction])


  // Place an explicitly confirmed order.

  const confirmOrder = useCallback(async (
    confirmationId,
    confirmed,
    extraConfirmed = false
  ) => {

    if (!confirmationId || confirmed !== true) {
      throw new Error(
        'Explicit order confirmation required'
      )
    }

    const result = await runAction(
      'place_order',
      {
        confirmation_id: confirmationId,
        confirmed: true,
        extra_confirmed: extraConfirmed === true,
      },
      'The order confirmation request has completed.',
      result => ({
        order: result,
      })
    )

    if (result?.order_placed !== true) {
      throw new Error(
        'Order placement could not be verified'
      )
    }

    return result

  }, [runAction])


  // Track an existing order.

  const trackOrder = useCallback(async (orderId) => {
    if (!orderId) {
      throw new Error('Order ID is required')
    }

    return runAction(
      'track_order',
      {
        order_id: orderId,
      },
      'Here is the latest recorded order status.',
      result => ({
        tracking: result,
      })
    )

  }, [runAction])


  // Refresh tracking information.

  const refreshOrder = useCallback(async (orderId) => {
    if (!orderId) {
      throw new Error('Order ID is required')
    }

    return runAction(
      'track_order',
      {
        order_id: orderId,
      },
      'Order status refreshed.'
    )

  }, [runAction])


  // Cancel only after explicit user confirmation.

  const cancelOrder = useCallback(async (
    orderId,
    confirmed
  ) => {

    if (!orderId || confirmed !== true) {
      throw new Error(
        'Explicit cancellation confirmation required'
      )
    }

    const result = await runAction(
      'cancel_order',
      {
        order_id: orderId,
        confirmed: true,
      },
      'The cancellation request has completed.'
    )

    if (result?.status !== 'CANCELLED') {
      throw new Error(
        'Cancellation could not be verified'
      )
    }

    return result

  }, [runAction])


  // Clear the conversation.

  // Clear the conversation.
const clearConversation = useCallback(() => {
  if (
    pendingMutation.current ||
    pendingRequest.current
  ) {
    return false
  }

  requestVersion.current += 1

  if (storageKey) {
    try {
      sessionStorage.removeItem(storageKey)
    } catch {
      // Continue if storage is unavailable.
    }
  }

  setMessages([])
  setIsLoading(false)
  setError('')

  return true
}, [storageKey])


  return {
    messages,
    isLoading,
    error,
    progress,
    sendMessage,
    addDishToCart,
    confirmOrder,
    trackOrder,
    refreshOrder,
    cancelOrder,
    clearConversation,
  }
}


export default useConversation
