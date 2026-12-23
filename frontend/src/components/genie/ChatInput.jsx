import { useRef, useEffect } from 'react'
import { Send, LoaderCircle } from 'lucide-react'

function ChatInput({
  value,
  onChange,
  onSend,
  isLoading = false,
}) {
  const textareaRef = useRef(null)

  const maxLength = 500

  useEffect(() => {
    const textarea = textareaRef.current

    if (!textarea) return

    textarea.style.height = 'auto'

    textarea.style.height =
      `${Math.min(textarea.scrollHeight, 160)}px`
  }, [value])

  function handleSubmit(event) {
    event.preventDefault()

    if (!value.trim() || isLoading) return

    onSend(value.trim())
  }

  function handleKeyDown(event) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()

      if (!isLoading && value.trim()) {
        onSend(value.trim())
      }
    }
  }

  return (
    <div className="
      bg-white border-t border-app-border
      p-4 sm:p-5
    ">

      <form
        onSubmit={handleSubmit}
        className="
          max-w-3xl mx-auto
          border border-app-border
          rounded-2xl p-3
          focus-within:ring-2
          focus-within:ring-emerald-200
          transition-all
        "
      >

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          onKeyDown={handleKeyDown}
          maxLength={maxLength}
          rows={1}
          aria-label="Your message to Twiggy Genie"
          placeholder="Ask Genie anything about food..."
          className="
            w-full resize-none
            min-h-12 max-h-40
            overflow-y-auto
            bg-transparent outline-none
            text-sm sm:text-base
            px-2 py-3
            placeholder:text-slate-400
          "
        />

        <div className="
          flex items-center justify-between
          gap-3 pt-2
          border-t border-app-border
        ">

          <div className="
            flex flex-col gap-1 px-2
          ">

            <span className="
              text-xs text-app-muted
            ">
              {value.length}/{maxLength} characters
            </span>

            <span className="
              hidden sm:inline
              text-[10px] text-app-muted
            ">
              Enter to send · Shift + Enter for a new line
            </span>

          </div>

          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            aria-label="Send message"
            className="
              flex items-center justify-center
              gap-2 px-4 py-3
              rounded-xl bg-emerald-700
              text-white text-sm font-semibold
              hover:bg-emerald-800
              disabled:opacity-40
              disabled:cursor-not-allowed
              transition-colors cursor-pointer
              shrink-0
            "
          >

            {isLoading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Processing
              </>
            ) : (
              <>
                <Send size={18} />
                Send
              </>
            )}

          </button>

        </div>

      </form>

      <p className="
        text-[11px] text-app-muted
        text-center mt-3
      ">
        Always review ingredients and order
        details before confirming.
      </p>

    </div>
  )
}

export default ChatInput