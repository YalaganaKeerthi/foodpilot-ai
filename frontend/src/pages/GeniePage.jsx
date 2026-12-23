import {
  useState,
  useEffect,
  useRef,
} from 'react'

import {
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { AlertCircle } from 'lucide-react'

import ChatHeader from '../components/genie/ChatHeader'
import ChatSafetyBanner from '../components/genie/ChatSafetyBanner'
import ChatWelcome from '../components/genie/ChatWelcome'
import ChatMessage from '../components/genie/ChatMessage'
import ChatInput from '../components/genie/ChatInput'
import TypingIndicator from '../components/genie/TypingIndicator'
import FoodRecommendationList from '../components/food/FoodRecommendationList'
import { demoDishes } from '../utils/demoDishes'

import useConversation from '../hooks/useConversation'
import ToolExecutionList from '../components/mcp/ToolExecutionList'
import { demoExecutions } from '../utils/demoExecutions'

function ChatWorkspace({ initialPrompt }) {
  const navigate = useNavigate()

  const [draft, setDraft] = useState(
    initialPrompt || ''
  )

  const messagesEndRef = useRef(null)

  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearConversation,
  } = useConversation()

  // Automatically scroll to the latest message.

  useEffect(() => {
    if (messages.length > 0 || isLoading) {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
  }, [messages, isLoading, error])

  function handleNewChat() {
    clearConversation()
    setDraft('')

    navigate('/genie', {
      replace: true,
      state: null,
    })
  }

  function handleSend(content) {
    if (!content.trim() || isLoading) return

    setDraft('')
    sendMessage(content)
  }

  return (
    <div className="
      bg-white border border-app-border
      rounded-2xl overflow-hidden
      shadow-sm flex flex-col
      h-[calc(100dvh-190px)]
      lg:h-[calc(100dvh-150px)]
      min-h-[440px]
    ">

      {/* Chat Header */}

      <ChatHeader
        onNewChat={handleNewChat}
      />

      {/* SafePlate Banner */}

      <ChatSafetyBanner />

      {/* Scrollable Conversation Area */}

      <div
        role="log"
        aria-label="Chat conversation"
        aria-live="polite"
        className="
          flex-1 min-h-0
          overflow-y-auto
          bg-slate-50/50
        "
      >

        {messages.length === 0 && !isLoading ? (

          <ChatWelcome
            onSelectPrompt={setDraft}
          />

        ) : (

          <div className="
            max-w-3xl mx-auto
            p-4 sm:p-6 space-y-6
          ">

            {messages.map((message) => (

                <ChatMessage
                    key={message.id}
                    message={message}
                >

                    {message.role === 'assistant' && (

                    <div className="space-y-4">

                      {/* MCP Execution Activity */}

                      <ToolExecutionList
                        executions={demoExecutions}
                        isDemo={true}
                      />

                      {/* Food Recommendations */}

                      <p className="
                        text-xs text-amber-700
                        bg-amber-50 rounded-lg p-2
                      ">
                        Demo recommendations — not live search results.
                      </p>

                      <FoodRecommendationList
                        dishes={demoDishes}
                        budget={300}
                      />

                    </div>

                  )}

                </ChatMessage>

            ))}

            {/* Loading Indicator */}

            {isLoading && (
              <TypingIndicator />
            )}

            {/* Error Message */}

            {error && (

              <div
                role="alert"
                className="
                  flex items-start gap-3
                  bg-red-50 border border-red-200
                  rounded-xl p-4
                  text-red-700 text-sm
                "
              >

                <AlertCircle
                  size={20}
                  className="shrink-0"
                />

                <p>{error}</p>

              </div>

            )}

            {/* Automatic Scroll Target */}

            <div ref={messagesEndRef} />

          </div>

        )}

      </div>

      {/* Chat Input */}

      <ChatInput
        value={draft}
        onChange={setDraft}
        onSend={handleSend}
        isLoading={isLoading}
      />

    </div>
  )
}

function GeniePage() {
  const location = useLocation()

  return (
    <ChatWorkspace
      key={location.key}
      initialPrompt={
        location.state?.initialPrompt || ''
      }
    />
  )
}

export default GeniePage