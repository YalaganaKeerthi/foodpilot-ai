import {
  ShieldCheck,
  Terminal,
  Heart,
} from 'lucide-react'

function Footer({ onNavigate }) {
  return (
    <div className="
      px-4 sm:px-6 lg:px-8 py-5
    ">

      <div className="
        max-w-7xl mx-auto
        flex flex-col sm:flex-row
        items-center justify-between gap-4
      ">

        {/* Application Information */}

        <div className="text-center sm:text-left">

          <p className="
            text-sm font-semibold text-app-text
          ">
            FoodPilot AI © {new Date().getFullYear()}
          </p>

          <p className="
            text-xs text-app-muted mt-1
          ">
            Powered by Twiggy Genie
          </p>

        </div>

        {/* Quick Navigation */}

        <div className="
          flex flex-wrap items-center
          justify-center gap-4
        ">

          <button
            type="button"
            onClick={() => onNavigate?.('/safeplate')}
            className="
              flex items-center gap-1.5
              text-xs font-medium text-brand-700
              hover:underline cursor-pointer
            "
          >
            <ShieldCheck size={16} />
            SafePlate
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('/mcp')}
            className="
              flex items-center gap-1.5
              text-xs font-medium text-brand-700
              hover:underline cursor-pointer
            "
          >
            <Terminal size={16} />
            MCP Console
          </button>

        </div>

        {/* Brand Message */}

        <div className="
          flex items-center gap-1.5
          text-xs text-app-muted
        ">

          <Heart
            size={14}
            className="text-emerald-600"
          />

          Built for smarter food choices

        </div>

      </div>

    </div>
  )
}

export default Footer