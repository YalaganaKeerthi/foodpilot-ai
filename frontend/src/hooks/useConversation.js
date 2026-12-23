import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react'

function createMessage(role, content) {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date().toISOString(),
  }
}

// Temporary response simulator.
// Replace with backend API integration later.

function generateResponse() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(
        'Your request has been received. Live AI processing and MCP tool execution are not connected yet.'
      )
    }, 1200)
  })
}

function useConversation() {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const requestVersion = useRef(0)
  const pendingRequest = useRef(false)

  useEffect(() => {
    return () => {
      requestVersion.current += 1
      pendingRequest.current = false
    }
  }, [])

  const sendMessage = useCallback(async (content) => {
    const text = content.trim()

    if (!text || pendingRequest.current) return

    pendingRequest.current = true

    const currentVersion = ++requestVersion.current

    const userMessage = createMessage(
      'user',
      text
    )

    setMessages((previous) => [
      ...previous,
      userMessage,
    ])

    setIsLoading(true)
    setError(null)

    try {
      const response = await generateResponse()

      // Ignore responses from cleared conversations.

      if (
        currentVersion !== requestVersion.current
      ) {
        return
      }

      const assistantMessage = createMessage(
        'assistant',
        response
      )

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ])

    } catch {
      if (
        currentVersion === requestVersion.current
      ) {
        setError(
          'Unable to process your request. Please try again.'
        )
      }

    } finally {
      if (
        currentVersion === requestVersion.current
      ) {
        pendingRequest.current = false
        setIsLoading(false)
      }
    }
  }, [])

  const clearConversation = useCallback(() => {
    requestVersion.current += 1
    pendingRequest.current = false

    setMessages([])
    setIsLoading(false)
    setError(null)
  }, [])

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearConversation,
  }
}

export default useConversation