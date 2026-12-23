import { Sparkles, Plus } from 'lucide-react'

function ChatHeader({ onNewChat }) {
  return (
    <div className="
      flex items-center justify-between
      gap-3 p-4 sm:p-5
      border-b border-app-border
      bg-white
    ">

      <div className="flex items-center gap-3">

        <div className="
          w-12 h-12 shrink-0 rounded-2xl
          bg-emerald-700 text-white
          flex items-center justify-center
        ">
          <Sparkles size={25} />
        </div>

        <div>

          <h1 className="
            text-lg sm:text-xl
            font-heading font-bold
          ">
            Twiggy Genie
          </h1>

          <p className="
            text-xs sm:text-sm text-app-muted mt-1
          ">
            Your intelligent food assistant
          </p>

        </div>

      </div>

      <button
        type="button"
        onClick={onNewChat}
        aria-label="Start a new chat"
        className="
          flex items-center gap-2
          border border-app-border
          rounded-xl px-3 py-2.5
          text-brand-700 text-sm font-semibold
          hover:bg-emerald-50
          transition-colors cursor-pointer
          shrink-0
        "
      >

        <Plus size={18} />

        <span className="hidden sm:inline">
          New Chat
        </span>

      </button>

    </div>
  )
}

export default ChatHeader