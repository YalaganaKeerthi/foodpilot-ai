import { useSettings } from '../../hooks/useSettings'
import { ChevronRight, ShieldCheck } from 'lucide-react'

import Logo from '../common/Logo'
import { navigationGroups } from '../../utils/navigation'

function Sidebar({
  activePath = '/',
  onNavigate,
}) {
  const { t } = useSettings()
  return (
    <div className="min-h-full flex flex-col bg-white">

      {/* Application Branding */}

      <div className="px-5 py-6">
        <Logo size="sm" />
      </div>

      <div className="border-b border-app-border mx-5" />

      {/* Navigation Groups */}

      <nav
        aria-label="Main navigation"
        className="flex-1 px-4 py-6 space-y-7"
      >

        {navigationGroups.map((group) => (

          <div key={t(group.title)}>

            <p className="
              px-3 mb-3 text-xs font-semibold
              uppercase tracking-wider text-app-muted
            ">
              {t(group.title)}
            </p>

            <div className="space-y-1">

              {group.items.map((item) => {

                const Icon = item.icon
                const isActive = activePath === item.path

                return (
                  <button
                    key={item.path}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(item.path)}
                    className={`
                      w-full flex items-center gap-3
                      px-3 py-3 rounded-xl
                      text-sm font-medium text-left
                      transition-colors duration-200
                      cursor-pointer
                      ${
                        isActive
                          ? 'bg-brand-100 text-brand-700'
                          : 'text-app-muted hover:bg-slate-100 hover:text-app-text'
                      }
                    `}
                  >

                    <Icon
                      size={20}
                      className="shrink-0"
                      aria-hidden="true"
                    />

                    <span className="flex-1">
                      {t(item.label)}
                    </span>

                    {isActive && (
                      <ChevronRight
                        size={16}
                        aria-hidden="true"
                      />
                    )}

                  </button>
                )
              })}

            </div>

          </div>
        ))}

      </nav>

      {/* SafePlate Information */}

      <div className="px-4 pb-5">

        <div className="
          rounded-2xl bg-emerald-50
          border border-emerald-200 p-4
        ">

          <div className="flex items-center gap-2">

            <ShieldCheck
              size={20}
              className="text-emerald-700 shrink-0"
            />

            <h3 className="
              text-sm font-semibold text-emerald-800
            ">
              SafePlate Intelligence
            </h3>

          </div>

          <p className="
            text-xs text-emerald-700
            leading-relaxed mt-2
          ">
            Personalized dietary and allergen
            conflict checks.
          </p>

        </div>

        <p className="
          text-center text-xs
          text-app-muted mt-5
        ">
          FoodPilot AI · v1.0
        </p>

      </div>

    </div>
  )
}

export default Sidebar