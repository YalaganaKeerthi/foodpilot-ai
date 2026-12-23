import { useState } from 'react'

import {
  Sparkles,
  UserRound,
  Copy,
  Check,
} from 'lucide-react'

function ChatMessage({ message, children }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const isUser = message.role === 'user'

  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString(
        'en-IN',
        {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }
      )
    : ''

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(
        message.content || ''
      )

      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
      setCopied(false)
    }
  }

  return (
    <div className={`
      flex items-start gap-3
      ${isUser ? 'flex-row-reverse' : ''}
    `}>

      {/* Message Avatar */}

      <div className={`
        w-9 h-9 rounded-xl shrink-0
        flex items-center justify-center
        ${
          isUser
            ? 'bg-slate-200 text-slate-600'
            : 'bg-brand-100 text-brand-700'
        }
      `}>

        {isUser
          ? <UserRound size={20} />
          : <Sparkles size={20} />
        }

      </div>

      {/* Message Content */}

      <div className={`
        min-w-0
        ${isUser ? 'max-w-[85%]' : 'flex-1'}
        ${isUser ? 'items-end' : 'items-start'}
        flex flex-col gap-2
      `}>

        {/* Sender and Timestamp */}

        <div className="
          flex items-center gap-2
          text-[11px]
        ">

          <span className={`
            font-semibold
            ${
              isUser
                ? 'text-app-text'
                : 'text-brand-700'
            }
          `}>
            {isUser ? 'You' : 'Twiggy Genie'}
          </span>

          {time && (
            <span className="text-app-muted">
              {time}
            </span>
          )}

        </div>

        {/* Message Bubble */}

        <div className={`
          rounded-2xl px-4 py-3
          text-sm leading-relaxed
          ${
            isUser
              ? 'bg-emerald-700 text-white rounded-tr-sm'
              : 'bg-white border border-app-border text-app-text rounded-tl-sm'
          }
        `}>

          <p className="
            whitespace-pre-wrap
            wrap-break-word
          ">
            {message.content}
          </p>

          {/* Future Structured Content */}

          {children && (
            <div className="mt-4 space-y-3">
              {children}
            </div>
          )}

          {/* Assistant Message Actions */}

          {!isUser && message.content && (

            <div className="
              flex items-center gap-3
              mt-4 pt-3
              border-t border-app-border
            ">

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy assistant response"
                className="
                  flex items-center gap-1.5
                  text-xs text-app-muted
                  hover:text-brand-700
                  transition-colors
                  cursor-pointer
                "
              >

                {copied
                  ? <Check size={15} />
                  : <Copy size={15} />
                }

                {copied ? 'Copied' : 'Copy'}

              </button>

              {copyError && (
                <span
                  role="status"
                  className="text-xs text-red-600"
                >
                  Unable to copy
                </span>
              )}

            </div>

          )}

        </div>

      </div>

    </div>
  )
}

export default ChatMessage