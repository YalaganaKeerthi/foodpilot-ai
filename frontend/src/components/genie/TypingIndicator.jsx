import { Sparkles } from 'lucide-react'

function TypingIndicator() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3"
    >

      <div className="
        w-9 h-9 rounded-xl shrink-0
        bg-brand-100 text-brand-700
        flex items-center justify-center
      ">
        <Sparkles size={20} />
      </div>

      <div>

        <p className="
          text-[11px] font-semibold
          text-brand-700 mb-2
        ">
          Twiggy Genie
        </p>

        <div className="
          flex items-center gap-3
          bg-white border border-app-border
          rounded-2xl rounded-tl-sm
          px-4 py-4
        ">

          <div
            aria-hidden="true"
            className="flex items-center gap-1"
          >

            {[0, 1, 2].map((index) => (

              <span
                key={index}
                className="
                  w-2 h-2 rounded-full
                  bg-emerald-500
                  motion-safe:animate-bounce
                "
                style={{
                  animationDelay: `${index * 150}ms`,
                }}
              />

            ))}

          </div>

          <span className="
            text-xs text-app-muted
          ">
            Genie is thinking...
          </span>

        </div>

      </div>

    </div>
  )
}

export default TypingIndicator