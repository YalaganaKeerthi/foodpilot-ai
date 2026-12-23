import { useNavigate } from 'react-router-dom'

import {
  ShieldCheck,
  Wallet,
  Package,
  Terminal,
  ArrowUpRight,
  ArrowRight,
  Leaf,
  AlertTriangle,
} from 'lucide-react'

import Card from '../common/Card'

function OverviewCard({
  title,
  icon: Icon,
  color,
  action,
  onClick,
  children,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        w-full text-left rounded-2xl
        focus-visible:outline-2
        focus-visible:outline-emerald-600
        cursor-pointer
      "
    >

      <Card className="
        h-full flex flex-col
        hover:border-emerald-300
        hover:shadow-md
        transition-all
      ">

        <div className="
          flex items-center justify-between mb-5
        ">

          <div className={`
            w-12 h-12 rounded-2xl
            flex items-center justify-center
            ${color}
          `}>
            <Icon size={24} />
          </div>

          <ArrowUpRight
            size={18}
            className="text-app-muted"
          />

        </div>

        <h3 className="
          text-sm font-semibold text-app-muted
          mb-3
        ">
          {title}
        </h3>

        <div className="flex-1">
          {children}
        </div>

        <div className="
          flex items-center justify-between
          border-t border-app-border
          mt-5 pt-4
          text-sm font-semibold text-brand-700
        ">

          <span>{action}</span>

          <ArrowRight size={16} />

        </div>

      </Card>

    </button>
  )
}

function OverviewCards({
  profile = {
    diet: 'veg',
    allergens: ['peanut'],
    budget: 500,
  },
  cartTotal = 0,
  activeOrders = 0,
  mcpConnected = null,
}) {
  const navigate = useNavigate()

  const budget = profile.budget ?? 0

  const allergens = profile.allergens ?? []

  const dietLabels = {
    veg: 'Vegetarian',
    non_veg: 'Non-vegetarian',
    vegan: 'Vegan',
    any: 'No preference',
  }

  const dietLabel =
    dietLabels[profile.diet] ||
    profile.diet ||
    'Not configured'

  const budgetUsed =
    budget > 0
      ? Math.min((cartTotal / budget) * 100, 100)
      : 0

  const remainingBudget =
    Math.max(budget - cartTotal, 0)

  const overBudget =
    budget > 0 && cartTotal > budget

  return (
    <section>

      {/* Section Heading */}

      <div className="mb-5">

        <h2 className="
          text-xl sm:text-2xl
          font-heading font-bold
        ">
          Your food workspace
        </h2>

        <p className="
          text-sm text-app-muted mt-2
        ">
          Personalized insights for smarter
          food choices.
        </p>

      </div>

      <div className="
        grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-4
      ">

        {/* SafePlate Card */}

        <OverviewCard
          title="SafePlate"
          icon={ShieldCheck}
          color="bg-emerald-100 text-emerald-700"
          action="Manage dietary profile"
          onClick={() => navigate('/safeplate')}
        >

          <h4 className="
            text-xl font-heading font-bold
          ">
            {dietLabel}
          </h4>

          <div className="
            flex flex-wrap gap-2 mt-4
          ">

            <span className="
              inline-flex items-center gap-1
              bg-emerald-50 text-emerald-700
              rounded-lg px-2 py-1 text-xs
              font-medium
            ">

              <Leaf size={13} />

              {dietLabel}

            </span>

            {allergens.map((allergen) => (

              <span
                key={allergen}
                className="
                  inline-flex items-center gap-1
                  bg-orange-50 text-orange-700
                  rounded-lg px-2 py-1
                  text-xs font-medium capitalize
                "
              >

                <AlertTriangle size={13} />

                {allergen}

              </span>

            ))}

          </div>

          <p className="
            text-xs text-app-muted mt-4
          ">
            {allergens.length > 0
              ? `${allergens.length} allergen preference(s)`
              : 'No allergens specified'}
          </p>

        </OverviewCard>

        {/* Budget Card */}

        <OverviewCard
          title="Your Budget"
          icon={Wallet}
          color="bg-blue-100 text-blue-700"
          action="Manage budget"
          onClick={() => navigate('/preferences')}
        >

          <h4 className="
            text-3xl font-heading font-extrabold
          ">
            ₹{budget.toLocaleString('en-IN')}
          </h4>

          <p className="
            text-xs text-app-muted mt-2
          ">
            Preferred meal budget
          </p>

          <div className="mt-5">

            <div className="
              flex justify-between
              text-xs mb-2
            ">

              <span className="text-app-muted">
                Cart total
              </span>

              <span className="font-semibold">
                ₹{cartTotal}
              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Meal budget used"
              aria-valuenow={Math.round(budgetUsed)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="
                h-2 rounded-full
                bg-slate-100 overflow-hidden
              "
            >

              <div
                className={`
                  h-full rounded-full
                  transition-all duration-500
                  ${
                    overBudget
                      ? 'bg-red-500'
                      : 'bg-emerald-500'
                  }
                `}
                style={{
                  width: `${budgetUsed}%`,
                }}
              />

            </div>

            <p className={`
              text-xs mt-2
              ${
                overBudget
                  ? 'text-red-600'
                  : 'text-app-muted'
              }
            `}>

              {overBudget
                ? `₹${cartTotal - budget} over budget`
                : `₹${remainingBudget} remaining`}

            </p>

          </div>

        </OverviewCard>

        {/* Orders Card */}

        <OverviewCard
          title="My Orders"
          icon={Package}
          color="bg-orange-100 text-orange-700"
          action="View order history"
          onClick={() => navigate('/orders')}
        >

          <h4 className="
            text-3xl font-heading font-extrabold
          ">
            {activeOrders}
          </h4>

          <p className="
            text-xs text-app-muted mt-2
          ">
            Active orders
          </p>

          <div className="
            flex items-center gap-2
            bg-slate-50 rounded-xl
            p-3 mt-5
          ">

            <span className={`
              w-2 h-2 rounded-full shrink-0
              ${
                activeOrders > 0
                  ? 'bg-emerald-500'
                  : 'bg-slate-400'
              }
            `}/>

            <p className="
              text-xs text-app-muted
            ">

              {activeOrders > 0
                ? 'Orders in progress'
                : 'No active deliveries'}

            </p>

          </div>

        </OverviewCard>

        {/* MCP Console Card */}

        <OverviewCard
          title="MCP Console"
          icon={Terminal}
          color="bg-purple-100 text-purple-700"
          action="Explore MCP tools"
          onClick={() => navigate('/mcp')}
        >

          <h4 className="
            text-xl font-heading font-bold
          ">
            AI Integration
          </h4>

          <div className="
            flex items-center gap-2 mt-4
          ">

            <span className={`
              w-2.5 h-2.5 rounded-full
              ${
                mcpConnected === true
                  ? 'bg-emerald-500'
                  : mcpConnected === false
                    ? 'bg-red-500'
                    : 'bg-slate-400'
              }
            `}/>

            <span className="
              text-xs font-medium
            ">

              {mcpConnected === true
                ? 'Connected'
                : mcpConnected === false
                  ? 'Disconnected'
                  : 'Connection not verified'}

            </span>

          </div>

          <p className="
            text-xs text-app-muted
            mt-4 leading-relaxed
          ">
            Model Context Protocol
            for AI-powered food ordering.
          </p>

        </OverviewCard>

      </div>

    </section>
  )
}

export default OverviewCards