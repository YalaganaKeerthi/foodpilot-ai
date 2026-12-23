import {
  Sparkles,
  ShieldCheck,
  Wallet,
  Sun,
  Moon,
  Sunset,
  Zap,
} from 'lucide-react'

import GeniePrompt from '../components/genie/GeniePrompt'
import OverviewCards from '../components/dashboard/OverviewCards'
import QuickActions from '../components/dashboard/QuickActions'
import SuggestedPrompts from '../components/dashboard/SuggestedPrompts'
import { useDashboard } from '../hooks/useDashboard'
import { RefreshCw } from 'lucide-react'

function DashboardPage({
  userName = 'Evaluation User',
}) {
  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 17
        ? 'Good afternoon'
        : 'Good evening'

  const GreetingIcon =
    hour < 12
      ? Sun
      : hour < 17
        ? Sunset
        : Moon
  const {
    cart,
    cartCount,
    cartTotal,
    cartLoading,
    cartError,
    statistics,
    loading,
    refreshDashboard,
  } = useDashboard()
  return (
    <div className="space-y-8">

      {/* Welcome Section */}

      <section className="
        flex items-center justify-between gap-4
      ">

        <div>

          <p className="
            text-xs font-semibold uppercase
            tracking-widest text-brand-700 mb-3
          ">
            Your personal food companion
          </p>

          <h1 className="
            text-2xl sm:text-3xl lg:text-4xl
            font-heading font-extrabold
            text-app-text
          ">
            {greeting}, {userName}!
          </h1>

          <p className="
            text-app-muted mt-3
            text-sm sm:text-base
          ">
            What would you like to eat today?
          </p>

        </div>

        <div className="
          hidden sm:flex shrink-0
          w-14 h-14 rounded-2xl
          bg-amber-100 text-amber-600
          items-center justify-center
        ">
          <GreetingIcon size={30} />
        </div>

      </section>

      {/* Twiggy Genie Hero */}

      <section className="
        relative overflow-hidden rounded-3xl
        bg-linear-to-br
        from-emerald-950
        via-emerald-800
        to-emerald-600
        p-6 sm:p-8 lg:p-10
        text-white shadow-lg
      ">

        <div
          aria-hidden="true"
          className="
            absolute -top-20 -right-20
            w-72 h-72 rounded-full
            bg-white/5 pointer-events-none
          "
        />

        <div
          aria-hidden="true"
          className="
            absolute -bottom-24 right-20
            w-64 h-64 rounded-full
            bg-white/5 pointer-events-none
          "
        />

        <div className="relative z-10 max-w-2xl">

          <div className="
            flex items-center gap-2
            text-emerald-200 mb-5
          ">

            <Sparkles size={23} />

            <span className="
              text-xs font-bold uppercase
              tracking-widest
            ">
              Meet Twiggy Genie
            </span>

          </div>

          <h2 className="
            font-heading font-extrabold
            text-3xl sm:text-4xl lg:text-5xl
            leading-tight
          ">
            Your cravings. Your rules. Your AI.
          </h2>

          <p className="
            mt-5 text-emerald-100
            text-sm sm:text-base
            leading-relaxed max-w-xl
          ">
            Discover delicious meals that match
            your taste, dietary preferences
            and budget with your intelligent
            food ordering assistant.
          </p>

          <GeniePrompt />

          <div className="
            flex flex-wrap items-center
            gap-x-6 gap-y-3 mt-8
          ">

            {[
              {
                icon: ShieldCheck,
                label: 'Diet-aware',
              },
              {
                icon: Wallet,
                label: 'Budget-friendly',
              },
              {
                icon: Zap,
                label: 'AI-powered',
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="
                    flex items-center gap-2
                    text-xs text-emerald-100
                  "
                >
                  <Icon size={16} />
                  {item.label}
                </div>
              )
            })}

          </div>

        </div>

      </section>

      {/* Personalized Overview */}

      <div className="space-y-4">

  	<div className="
    	  flex items-center justify-between gap-3
  	">

    	  <h2 className="font-heading font-bold text-lg">
            Your Overview
          </h2>

          <button
      	    type="button"
            disabled={loading || cartLoading}
            onClick={refreshDashboard}
            className="
              flex items-center gap-2
              border border-app-border
              rounded-xl px-3 py-2
              bg-white text-sm font-semibold
              disabled:opacity-50
            "
          >
            <RefreshCw
              size={16}
              className={
                loading || cartLoading
                  ? 'animate-spin'
                  : ''
              }
            />

            Refresh
          </button>

        </div>

        {cartError && (
          <p role="alert" className="text-sm text-red-600">
            {cartError}
          </p>
        )}

        <OverviewCards
    	  statistics={statistics}
          cartCount={cartCount}
          cartTotal={cartTotal}
          cartAvailable={cart !== null}
          loading={loading || cartLoading}
         />

        </div>

      {/* Quick Actions */}

      <QuickActions />

      {/* Suggested Food Requests */}

      <SuggestedPrompts />

    </div>
  )
}

export default DashboardPage