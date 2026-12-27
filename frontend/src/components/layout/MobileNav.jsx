import { useSettings } from '../../hooks/useSettings'
import { useState } from 'react'
import { Menu, X, ChevronRight } from 'lucide-react'

import { navigationGroups } from '../../utils/navigation'

const navigationItems = navigationGroups.flatMap(
  (group) => group.items
)

const primaryItems = [
  { path: '/', shortLabel: 'Home' },
  { path: '/genie', shortLabel: 'Genie' },
  { path: '/explore', shortLabel: 'Explore' },
  { path: '/cart', shortLabel: 'Cart' },
].map((item) => ({
  ...navigationItems.find(
    (nav) => nav.path === item.path
  ),
  ...item,
}))

const secondaryItems = navigationItems.filter(
  (item) =>
    !primaryItems.some(
      (primary) => primary.path === item.path
    )
)

function MobileNav({
  activePath = '/',
  onNavigate,
  cartCount = 0,
}) {
  const [showMore, setShowMore] = useState(false)
  const { t } = useSettings()

  const isMoreActive = secondaryItems.some(
    (item) => item.path === activePath
  )

  function navigateTo(path) {
    setShowMore(false)
    onNavigate?.(path)
  }

  return (
    <div
      className="relative bg-white"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setShowMore(false)
        }
      }}
    >

      {/* More Navigation Panel */}

      {showMore && (
        <>
          <button
            type="button"
            aria-label="Close more navigation"
            className="
              fixed inset-0 bg-black/30 z-40
            "
            onClick={() => setShowMore(false)}
          />

          <div
            id="mobile-more-menu"
            className="
              absolute bottom-full left-0 right-0
              z-50 bg-white rounded-t-3xl
              border border-app-border
              shadow-2xl p-5
            "
          >

            <div className="
              flex items-center justify-between mb-5
            ">

              <div>
                <h3 className="
                  font-heading text-lg font-bold
                ">{t('More Options')}</h3>

                <p className="text-xs text-app-muted">{t('Explore your FoodPilot workspace')}</p>
              </div>

              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setShowMore(false)}
                className="
                  p-2 rounded-xl hover:bg-slate-100
                "
              >
                <X size={22} />
              </button>

            </div>

            <div className="space-y-2">

              {secondaryItems.map((item) => {
                const Icon = item.icon
                const isActive =
                  activePath === item.path

                return (
                  <button
                    key={item.path}
                    type="button"
                    aria-current={
                      isActive ? 'page' : undefined
                    }
                    onClick={() =>
                      navigateTo(item.path)
                    }
                    className={`
                      w-full flex items-center
                      gap-3 p-4 rounded-xl
                      text-left text-sm font-medium
                      transition-colors
                      ${
                        isActive
                          ? 'bg-brand-100 text-brand-700'
                          : 'hover:bg-slate-100 text-app-text'
                      }
                    `}
                  >

                    <Icon size={22} />

                    <span className="flex-1">
                      {t(item.label)}
                    </span>

                    <ChevronRight size={16} />

                  </button>
                )
              })}

            </div>

          </div>
        </>
      )}

      {/* Bottom Navigation Bar */}

      <nav
        aria-label="Mobile navigation"
        className="
          relative z-50 bg-white
          grid grid-cols-5
          border-t border-app-border
          px-2 pt-2
          pb-[max(0.5rem,env(safe-area-inset-bottom))]
        "
      >

        {primaryItems.map((item) => {
          const Icon = item.icon
          const isActive =
            activePath === item.path

          return (
            <button
              key={item.path}
              type="button"
              aria-current={
                isActive ? 'page' : undefined
              }
              onClick={() =>
                navigateTo(item.path)
              }
              className={`
                flex flex-col items-center
                justify-center gap-1
                py-2 px-1 rounded-xl
                transition-colors
                ${
                  isActive
                    ? 'text-brand-700 bg-brand-100'
                    : 'text-app-muted hover:bg-slate-50'
                }
              `}
            >

              <div className="relative">

                <Icon size={23} />

                {item.path === '/cart' &&
                  cartCount > 0 && (
                    <span className="
                      absolute -top-2 -right-3
                      min-w-4 h-4 px-1
                      bg-brand-700 text-white
                      rounded-full text-[10px]
                      flex items-center justify-center
                    ">
                      {cartCount}
                    </span>
                  )}

              </div>

              <span className="
                text-[11px] font-medium
              ">
                {t(item.shortLabel)}
              </span>

            </button>
          )
        })}

        {/* More Button */}

        <button
          type="button"
          aria-expanded={showMore}
          aria-controls={
            showMore
              ? 'mobile-more-menu'
              : undefined
          }
          onClick={() =>
            setShowMore((current) => !current)
          }
          className={`
            flex flex-col items-center
            justify-center gap-1
            py-2 px-1 rounded-xl
            transition-colors
            ${
              showMore || isMoreActive
                ? 'bg-brand-100 text-brand-700'
                : 'text-app-muted hover:bg-slate-50'
            }
          `}
        >

          {showMore
            ? <X size={23} />
            : <Menu size={23} />
          }

          <span className="
            text-[11px] font-medium
          ">{t('More')}</span>

        </button>

      </nav>

    </div>
  )
}

export default MobileNav