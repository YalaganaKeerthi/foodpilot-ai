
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

  const conversationRef = useRef(null)
  const latestMessageRef = useRef(null)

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


  // Scroll only the conversation, not the application viewport.
  // Keep the start of each new assistant reply (including reading controls)
  // visible, even when the reply contains many food cards.
  useEffect(() => {
    const conversation = conversationRef.current
    if (!conversation) return

    if (isLoading || error) {
      conversation.scrollTop = conversation.scrollHeight
      return
    }
    if (messages.length === 0) {
      conversation.scrollTop = 0
      return
    }
    const latest = latestMessageRef.current
    if (latest) {
      const top = conversation.scrollTop +
        latest.getBoundingClientRect().top -
        conversation.getBoundingClientRect().top - 12
      conversation.scrollTop = Math.max(0, top)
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
      shadow-sm flex flex-col flex-1 min-h-0 w-full
    ">

      {/* Keep header controls reachable even in a short viewport. */}
      <div className="shrink-0 max-h-[40%] overflow-y-auto">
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


      </div>

      {/* Scrollable Conversation Area */}

      <div
        ref={conversationRef}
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

            {messages.map((message, index) => (

              <div key={message.id}
                ref={index === messages.length - 1 ? latestMessageRef : null}>
              <ChatMessage
                message={message}
              >

                {message.role === 'assistant' && (

                  <div className="space-y-4">

                    {/* Technical traces are available to reviewers on demand. */}
                    {message.executions?.length > 0 && (
                      <details className="rounded-xl border border-app-border px-3 py-2">
                        <summary className="cursor-pointer rounded text-xs font-medium text-app-muted hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-emerald-600">
                          {({en:'View AI activity',te:'AI కార్యకలాపాలను చూడండి',hi:'AI गतिविधि देखें'})[settings.language] || 'View AI activity'} · {message.executions.length}
                        </summary>
                        <div className="mt-3">
                          <ToolExecutionList
                            executions={message.executions}
                            isDemo={false}
                          />
                        </div>
                      </details>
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
              </div>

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




          </div>

        )}

      </div>


      {/* The composer never belongs to the message scrolling area. */}
      <div className="shrink-0 max-h-[50%] overflow-y-auto">
        <ChatInput
          value={draft}
          onChange={setDraft}
          onSend={handleSend}
          isLoading={isLoading}
        />
      </div>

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
