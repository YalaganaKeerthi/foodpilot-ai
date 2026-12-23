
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


function createMessage(role, content, extra = {}) {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date().toISOString(),
    ...extra,
  }
}


function useConversation() {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const requestVersion = useRef(0)
  const pendingRequest = useRef(false)
  const pendingMutation = useRef(false)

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
      const response =
        await generateGenieResponse(message)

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
  }, [])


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

  const clearConversation = useCallback(() => {
    if (
      pendingMutation.current ||
      pendingRequest.current
    ) {
      return false
    }

    requestVersion.current += 1

    setMessages([])
    setIsLoading(false)
    setError('')

    return true
  }, [])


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
