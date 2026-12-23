import { useNavigate } from 'react-router-dom'

import {
  Utensils,
  ShoppingCart,
  ShieldCheck,
  Settings,
  ArrowUpRight,
} from 'lucide-react'

const quickActions = [
  {
    title: 'Explore Food',
    description: 'Discover delicious meals',
    icon: Utensils,
    path: '/explore',
  },
  {
    title: 'View Cart',
    description: 'Review your selections',
    icon: ShoppingCart,
    path: '/cart',
  },
  {
    title: 'SafePlate',
    description: 'Manage dietary preferences',
    icon: ShieldCheck,
    path: '/safeplate',
  },
  {
    title: 'Preferences',
    description: 'Personalize your experience',
    icon: Settings,
    path: '/preferences',
  },
]

function QuickActions() {
  const navigate = useNavigate()

  return (
    <section>

      <h2 className="
        text-xl sm:text-2xl
        font-heading font-bold
      ">
        Quick actions
      </h2>

      <p className="
        text-sm text-app-muted mt-2 mb-5
      ">
        Everything you need, just one click away.
      </p>

      <div className="
        grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-4
      ">

        {quickActions.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => navigate(item.path)}
              className="
                bg-white rounded-2xl
                border border-app-border
                p-5 text-left
                hover:border-emerald-300
                hover:bg-emerald-50
                hover:shadow-md
                transition-all cursor-pointer
                focus-visible:outline-2
                focus-visible:outline-emerald-600
              "
            >

              <div className="
                flex items-center
                justify-between mb-4
              ">

                <div className="
                  w-11 h-11 rounded-xl
                  bg-brand-100 text-brand-700
                  flex items-center justify-center
                ">
                  <Icon size={22} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-app-muted"
                />

              </div>

              <h3 className="
                font-heading font-bold text-sm
              ">
                {item.title}
              </h3>

              <p className="
                text-xs text-app-muted
                mt-2 leading-relaxed
              ">
                {item.description}
              </p>

            </button>
          )
        })}

      </div>

    </section>
  )
}

export default QuickActions