import { ShieldCheck, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function ChatSafetyBanner() {
  const navigate = useNavigate()

  return (
    <div className="
      bg-emerald-50
      border-b border-emerald-100
      px-4 sm:px-5 py-3
      flex items-center gap-3
    ">

      <ShieldCheck
        size={24}
        className="text-emerald-700 shrink-0"
      />

      <div className="flex-1 min-w-0">

        <p className="
          text-sm font-semibold text-emerald-800
        ">
          SafePlate Intelligence
        </p>

        <p className="
          text-xs text-emerald-700 mt-1
          leading-relaxed
        ">
          Dietary preferences, allergen checks
          and budget-aware food ordering.
        </p>

      </div>

      <button
        type="button"
        aria-label="Manage dietary preferences"
        onClick={() => navigate('/safeplate')}
        className="
          flex items-center gap-1
          text-emerald-700 text-xs
          font-semibold hover:underline
          cursor-pointer shrink-0
        "
      >

        <span className="hidden sm:inline">
          Manage
        </span>

        <ChevronRight size={18} />

      </button>

    </div>
  )
}

export default ChatSafetyBanner