
import {
  useState,
  useEffect,
  useRef,
} from 'react'

import {
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { AlertCircle, Sparkles } from 'lucide-react'
import { useSettings } from '../hooks/useSettings'
import { RECOMMENDATION_MODES } from '../utils/recommendationPreferences'

import ChatHeader from '../components/genie/ChatHeader'
import ChatSafetyBanner from '../components/genie/ChatSafetyBanner'
import ChatWelcome from '../components/genie/ChatWelcome'
import ChatMessage from '../components/genie/ChatMessage'
import ChatInput from '../components/genie/ChatInput'
import TypingIndicator from '../components/genie/TypingIndicator'

import FoodRecommendationList from '../components/food/FoodRecommendationList'
import ToolExecutionList from '../components/mcp/ToolExecutionList'
import OrderPreviewCard from '../components/orders/OrderPreviewCard'
import OrderTrackingCard from '../components/orders/OrderTrackingCard'
import OrderSuccessCard from '../components/orders/OrderSuccessCard'

import useConversation from '../hooks/useConversation'


function ChatWorkspace({ initialPrompt }) {
  const { settings, updateSettings, t } = useSettings()
  const navigate = useNavigate()

  const [draft, setDraft] = useState(
    initialPrompt || ''
  )

  const messagesEndRef = useRef(null)

  const {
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
  } = useConversation()


  // Automatically scroll to the latest message.

  useEffect(() => {
    if (messages.length > 0 || isLoading || error) {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
  }, [messages, isLoading, error])


  // Start a new conversation.

  function handleNewChat() {
    const cleared = clearConversation()

    if (!cleared) return

    setDraft('')

    navigate('/genie', {
      replace: true,
      state: null,
    })
  }


  // Send a message to Gemini and MCP.

  function handleSend(content) {
    if (!content.trim() || isLoading) {
      return
    }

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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-app-border bg-app-surface px-4 py-2 text-app-text">
        <label htmlFor="genie-priority" className="text-xs font-semibold flex items-center gap-2">
          <Sparkles size={16} className="text-brand-700" /> {t('Recommendation mode')}
        </label>
        <select id="genie-priority" disabled={isLoading} value={settings.recommendationMode}
          onChange={event => updateSettings({ recommendationMode: event.target.value })}
          className="rounded-lg bg-app-background border border-app-border px-2 py-1.5 text-xs font-semibold max-w-full">
          {RECOMMENDATION_MODES.map(option => <option key={option.value} value={option.value}>{t(option.label)}</option>)}
        </select>
      </div>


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

        {messages.length === 0 && !isLoading && !error ? (

          <ChatWelcome
            onSelectPrompt={setDraft}
          />

        ) : (

          <div className="
            max-w-3xl mx-auto
            p-4 sm:p-6 space-y-6
          ">

            {/* Conversation Messages */}

            {messages.map((message) => (

              <ChatMessage
                key={message.id}
                message={message}
              >

                {message.role === 'assistant' && (

                  <div className="space-y-4">

                    {/* Actual MCP Execution Activity */}

                    {message.executions?.length > 0 && (

                      <ToolExecutionList
                        executions={message.executions}
                        isDemo={false}
                      />

                    )}


                    {/* Live Food Recommendations */}

                    {message.dishes?.length > 0 && (

                      <FoodRecommendationList
                        dishes={message.dishes}
                        budget={message.budget ?? null}
                        onAddToCart={addDishToCart}
                      />

                    )}
                    {/* Order Preview and Explicit Confirmation */}

                    {message.preview && (

                      <OrderPreviewCard
                        preview={message.preview}
                        onConfirm={confirmOrder}
                      />

                    )}
                    {/* Successful Order Placement */}

                    {message.order && (

                      <OrderSuccessCard
                        order={message.order}
                        onTrack={trackOrder}
                      />

                    )}
                    {/* Order Tracking and Cancellation */}

                    {message.tracking && (

                      <OrderTrackingCard
                        order={message.tracking}
                        onRefresh={refreshOrder}
                        onCancel={cancelOrder}
                      />

                    )}

                  </div>

                )}

              </ChatMessage>

            ))}


            {/* AI Processing Indicator */}

            {isLoading && (
              <div>
                <TypingIndicator />
                {progress && <p role="status" className="text-xs text-app-muted mt-2">{progress}</p>}
              </div>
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
