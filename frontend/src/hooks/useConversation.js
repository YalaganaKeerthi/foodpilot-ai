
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
    setIsLoading(true)

    setMessages(previous => [
      ...previous,
      createMessage('user', message),
    ])

    try {
      const latestOrderId = getLatestOrderId(messages)

      const response = await generateGenieResponse(
        message,
        latestOrderId
      )

      if (version !== requestVersion.current) {
        return
      }

      setMessages(previous => [
        ...previous,

        createMessage(
          'assistant',
          response.content,
          {
            dishes: response.dishes,
            executions: response.executions,
            budget: response.budget,
            intent: response.intent,
            preview: response.preview,
            tracking: response.tracking,
          }
        ),
      ])
    } catch {
      if (version === requestVersion.current) {
        setError(
          'Unable to process your request. Please try again.'
        )
      }
    } finally {
      if (version === requestVersion.current) {
        pendingRequest.current = false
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

    pendingMutation.current = true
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
              ? successMessage
              : 'Unable to complete this operation.',
            {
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
        setIsLoading(false)
      }
    }

  }, [])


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
