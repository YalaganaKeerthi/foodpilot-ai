
import {
  ShoppingCart,
  Package,
  Store,
  Server,
} from 'lucide-react'


function OverviewCards({
  statistics,
  cartCount,
  cartTotal,
  cartAvailable,
  loading,
}) {
  const cards = [
    {
      label: 'Cart Items',

      value: cartAvailable
        ? cartCount
        : '—',

      description: cartAvailable
        ? `Cart total: ₹${cartTotal}`
        : 'Cart data unavailable',

      icon: ShoppingCart,
      color: 'text-emerald-700 bg-emerald-50',
    },

    {
      label: 'Active Orders',

      value: statistics?.activeOrders ?? '—',

      description:
        statistics?.totalOrders != null
          ? `${statistics.totalOrders} total orders`
          : 'Order data unavailable',

      icon: Package,
      color: 'text-blue-700 bg-blue-50',
    },

    {
      label: 'Available Restaurants',

      value: statistics?.restaurants ?? '—',

      description: 'Open restaurants in your city',

      icon: Store,
      color: 'text-amber-700 bg-amber-50',
    },

    {
      label: 'MCP Tools',

      value: statistics?.mcpTools ?? '—',

      description: statistics?.mcpConnected
        ? 'MCP server connected'
        : 'Connection unavailable',

      icon: Server,
      color: 'text-violet-700 bg-violet-50',
    },
  ]


  return (
    <div className="
      grid grid-cols-2 xl:grid-cols-4 gap-4
    ">

      {cards.map(card => {
        const Icon = card.icon

        return (
          <div
            key={card.label}
            className="
              bg-white border border-app-border
              rounded-2xl p-4 sm:p-5
              shadow-sm
            "
          >

            <div className={`
              w-11 h-11 rounded-xl
              flex items-center justify-center
              mb-4 ${card.color}
            `}>
              <Icon size={23} />
            </div>

            <p className="text-xs text-app-muted">
              {card.label}
            </p>

            <p className="
              text-2xl sm:text-3xl
              font-heading font-bold mt-2
            ">
              {loading ? '...' : card.value}
            </p>

            <p className="
              text-xs text-app-muted mt-2
            ">
              {card.description}
            </p>

          </div>
        )
      })}

    </div>
  )
}


export default OverviewCards
