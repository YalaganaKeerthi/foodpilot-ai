import { useState, useEffect, useRef } from 'react'
import { genieSpeechSupported, playGenieSpeech, stopGenieSpeech } from '../../utils/genieSpeech'
import { useSettings } from '../../hooks/useSettings'
import { genieText } from '../../utils/genieLanguage'

import {
  Sparkles,
  UserRound,
  Copy,
  Check,
  Volume2,
  Square,
} from 'lucide-react'

function ChatMessage({ message, children }) {
  const {settings}=useSettings()
  const t=key=>genieText(settings.language,key)
  const [speechStatus, setSpeechStatus] = useState('idle')
  const speechOwner = useRef(Symbol('genie-message'))
  useEffect(() => {
    const owner = speechOwner.current
    if (genieSpeechSupported()) {
      try { window.speechSynthesis.getVoices() } catch {}
    }
    return () => {
      // Suppress the cleanup callback for the unmounted component.
      stopGenieSpeech(owner, false)
    }
  }, [])
  function handleReadAloud() {
    if (speechStatus === 'reading') {
      stopGenieSpeech(speechOwner.current)
    } else {
      playGenieSpeech({
        owner: speechOwner.current,
        text: message.content,
        language: message.language,
        onChange: setSpeechStatus,
      })
    }
  }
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
            {isUser ? t('you') : 'Twiggy Genie'}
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

          <p lang={message.language || undefined} dir="auto" className="
            whitespace-pre-wrap
            wrap-break-word
          ">
            {message.content}
          </p>

          {/* Assistant Message Actions */}

          {!isUser && message.content && (

            <div className="
              flex flex-wrap items-center gap-3
              mt-2 pt-2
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

                {copied ? t('copied') : t('copy')}

              </button>

              {genieSpeechSupported() && (
                <button
                  type="button"
                  aria-label={t(speechStatus === 'reading' ? 'stopReading' : 'readAloud')}
                  aria-pressed={speechStatus === 'reading'}
                  onClick={handleReadAloud}
                  className="flex items-center gap-1.5 text-xs text-app-muted hover:text-brand-700 transition-colors cursor-pointer"
                >
                  {speechStatus === 'reading' ? <Square size={15} /> : <Volume2 size={16} />}
                  {t(speechStatus === 'reading' ? 'stopReading' : 'readAloud')}
                </button>
              )}
              {['speechUnavailable','speechFailed'].includes(speechStatus) && (
                <span role="status" className="text-xs text-app-muted">{t(speechStatus)}</span>
              )}

              {copyError && (
                <span
                  role="status"
                  className="text-xs text-red-600"
                >
                  {t('copyError')}
                </span>
              )}

            </div>

          )}

          {/* Future Structured Content */}

          {children && (
            <div className="mt-4 space-y-3">
              {children}
            </div>
          )}

        </div>

      </div>

    </div>
  )
}

export default ChatMessage