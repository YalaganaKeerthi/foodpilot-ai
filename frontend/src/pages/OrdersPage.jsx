
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Package,
  ShoppingBag,
  Clock,
  MapPin,
  RefreshCw,
  LoaderCircle,
  ChevronRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

import {
  getOrders,
  getOrder,
  trackOrder,
} from '../services/orderService'

import {
  callMCPTool,
} from '../services/mcpService'

import OrderTrackingCard from
  '../components/orders/OrderTrackingCard'


function formatDate(value) {
  if (!value) return 'Unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable'
  }

  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}


function formatAmount(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  })
}


function OrdersPage() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('all')

  const [selectedOrder, setSelectedOrder] =
    useState(null)

  const [orderItems, setOrderItems] = useState([])
  const [tracking, setTracking] = useState(null)

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const operationLock = useRef(false)


  // Load actual order history.

  useEffect(() => {
    let active = true

    async function loadOrders() {
      try {
        const result = await getOrders()

        if (!Array.isArray(result?.orders)) {
          throw new Error('Invalid orders response')
        }

        if (active) {
          setOrders(result.orders)
        }

      } catch {
        if (active) {
          setError('Unable to load your order history.')
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      active = false
    }
  }, [])


  // Refresh order history.

  async function handleRefreshOrders() {
    if (operationLock.current) return

    operationLock.current = true
    setBusy(true)
    setError('')

    try {
      const result = await getOrders()

      if (!Array.isArray(result?.orders)) {
        throw new Error('Invalid orders response')
      }

      setOrders(result.orders)

    } catch {
      setError('Unable to refresh order history.')

    } finally {
      operationLock.current = false
      setBusy(false)
    }
  }


  // Open selected order details.

  async function handleViewOrder(order) {
    const orderId = order.order_id || order.id

    if (!orderId || operationLock.current) return

    operationLock.current = true
    setBusy(true)
    setError('')
    setSelectedOrder(null)
    setOrderItems([])
    setTracking(null)

    try {
      const [details, status] = await Promise.all([
        getOrder(orderId),
        trackOrder(orderId),
      ])

      if (
        !details?.order ||
        !Array.isArray(details.items) ||
        status?.order_id !== orderId
      ) {
        throw new Error('Invalid order details')
      }

      setSelectedOrder(details.order)
      setOrderItems(details.items)
      setTracking(status)

    } catch {
      setError('Unable to retrieve order details.')

    } finally {
      operationLock.current = false
      setBusy(false)
    }
  }


  // Update matching order in local history.

  function updateOrderHistory(orderId, updates) {
    setOrders(previous =>
      previous.map(order =>
        (order.order_id || order.id) === orderId
          ? { ...order, ...updates }
          : order
      )
    )

    setSelectedOrder(previous =>
      previous
        ? { ...previous, ...updates }
        : previous
    )
  }


  // Retrieve latest recorded order status.

  async function handleTrackOrder(orderId) {
    if (operationLock.current) {
      throw new Error('Another operation is running')
    }

    operationLock.current = true
    setBusy(true)
    setError('')

    try {
      const result = await trackOrder(orderId)

      if (result?.order_id !== orderId) {
        throw new Error('Invalid tracking response')
      }

      setTracking(result)

      updateOrderHistory(orderId, {
        status: result.status,
        eta_minutes: result.eta_minutes,
        cancelled_at: result.cancelled_at,
      })

      return result

    } catch (error) {
      setError('Unable to refresh order status.')
      throw error

    } finally {
      operationLock.current = false
      setBusy(false)
    }
  }


  // Cancel through MCP with explicit confirmation.

  async function handleCancelOrder(orderId, confirmed) {
    if (
      !orderId ||
      confirmed !== true ||
      tracking?.order_id !== orderId ||
      tracking?.status !== 'PLACED'
    ) {
      throw new Error('Explicit cancellation confirmation required')
    }

    if (operationLock.current) {
      throw new Error('Another operation is running')
    }

    operationLock.current = true
    setBusy(true)
    setError('')

    try {
      const result = await callMCPTool(
        'cancel_order',
        {
          order_id: orderId,
          confirmed: true,
        }
      )

      if (
        result?.status !== 'CANCELLED' ||
        result?.order_id !== orderId
      ) {
        throw new Error('Cancellation not verified')
      }

      const updates = {
        status: 'CANCELLED',
        eta_minutes: 0,
        cancelled_at: result.cancelled_at,
      }

      setTracking(previous => ({
        ...previous,
        ...updates,
      }))

      updateOrderHistory(orderId, updates)

      return result

    } catch (error) {
      setError(
        'Unable to verify cancellation. Refresh the order status before trying again.'
      )

      throw error

    } finally {
      operationLock.current = false
      setBusy(false)
    }
  }


  // Return to order history.

  function handleBack() {
    if (operationLock.current) return

    setSelectedOrder(null)
    setOrderItems([])
    setTracking(null)
    setError('')
  }


  const activeCount = orders.filter(
    order => order.status === 'PLACED'
  ).length

  const cancelledCount = orders.filter(
    order => order.status === 'CANCELLED'
  ).length


  const filteredOrders = orders
    .filter(order => {
      if (filter === 'active') {
        return order.status === 'PLACED'
      }

      if (filter === 'cancelled') {
        return order.status === 'CANCELLED'
      }

      return true
    })
    .sort((first, second) =>
      new Date(second.created_at) -
      new Date(first.created_at)
    )


  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="
        flex flex-wrap items-center
        justify-between gap-3
      ">

        <div>
          <h1 className="
            text-2xl sm:text-3xl
            font-heading font-bold text-app-text
          ">
            My Orders
          </h1>

          <p className="text-sm text-app-muted mt-1">
            View, track and manage your food orders.
          </p>
        </div>

        {!selectedOrder && (

          <button
            type="button"
            disabled={loading || busy}
            onClick={handleRefreshOrders}
            className="
              bg-white border border-app-border
              rounded-xl px-4 py-2.5
              text-sm font-semibold
              flex items-center gap-2
              disabled:opacity-50
            "
          >
            <RefreshCw
              size={17}
              className={busy ? 'animate-spin' : ''}
            />

            Refresh Orders
          </button>

        )}

      </div>


      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="
            bg-red-50 border border-red-200
            rounded-xl p-4 text-sm text-red-700
            flex items-start gap-2
          "
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {error}
        </div>

      )}


      {loading ? (

        <div className="
          flex flex-col items-center
          justify-center py-16 gap-3
        ">
          <LoaderCircle
            size={32}
            className="animate-spin text-emerald-700"
          />

          <p className="text-sm text-app-muted">
            Loading your orders...
          </p>
        </div>

      ) : selectedOrder && tracking ? (

        /* Selected Order Details */

        <section className="space-y-5">

          <button
            type="button"
            disabled={busy}
            onClick={handleBack}
            className="
              flex items-center gap-2
              text-sm font-semibold text-emerald-700
              disabled:opacity-50
            "
          >
            <ArrowLeft size={18} />
            Back to Orders
          </button>


          <div className="
            grid grid-cols-1 xl:grid-cols-2
            gap-5 items-start
          ">

            {/* Tracking Component */}

            <OrderTrackingCard
              key={tracking.order_id}
              order={tracking}
              onRefresh={handleTrackOrder}
              onCancel={handleCancelOrder}
            />


            {/* Purchased Items */}

            <div className="
              bg-white border border-app-border
              rounded-2xl p-5 space-y-4
            ">

              <h2 className="
                font-heading font-bold text-lg
                flex items-center gap-2
              ">
                <ShoppingBag
                  size={21}
                  className="text-emerald-700"
                />

                Order Items
              </h2>


              {orderItems.map((item, index) => (

                <div
                  key={`${item.dish_id}-${index}`}
                  className="
                    border border-app-border
                    rounded-xl p-4
                    flex justify-between gap-3
                  "
                >

                  <div>
                    <p className="font-semibold text-sm">
                      {item.dish_name || item.name}
                    </p>

                    <p className="
                      text-xs text-app-muted mt-1
                    ">
                      Quantity: {item.quantity}
                    </p>

                    <p className="
                      text-xs text-app-muted mt-1
                    ">
                      {formatAmount(item.unit_price)}
                      {' '}each
                    </p>
                  </div>

                  <p className="
                    font-bold text-emerald-700 text-sm
                  ">
                    {formatAmount(
                      Number(item.unit_price) *
                      Number(item.quantity)
                    )}
                  </p>

                </div>

              ))}


              {orderItems.length === 0 && (

                <p className="text-sm text-app-muted">
                  No order items were returned.
                </p>

              )}


              <div className="
                border-t border-app-border pt-4
                flex justify-between items-center
              ">

                <span className="font-semibold">
                  Order Total
                </span>

                <span className="
                  text-xl font-bold text-emerald-700
                ">
                  {formatAmount(selectedOrder.total)}
                </span>

              </div>


              <p className="text-xs text-app-muted">
                Ordered on:
                {' '}
                {formatDate(selectedOrder.created_at)}
              </p>

            </div>

          </div>

        </section>

      ) : (

        /* Order History */

        <>

          {/* Overview Cards */}

          <div className="
            grid grid-cols-1 sm:grid-cols-3 gap-4
          ">

            <div className="
              bg-white border border-app-border
              rounded-2xl p-5
            ">

              <Package
                size={25}
                className="text-emerald-700 mb-3"
              />

              <p className="text-sm text-app-muted">
                Total Orders
              </p>

              <p className="text-3xl font-bold mt-2">
                {orders.length}
              </p>

            </div>


            <div className="
              bg-white border border-app-border
              rounded-2xl p-5
            ">

              <CheckCircle2
                size={25}
                className="text-emerald-700 mb-3"
              />

              <p className="text-sm text-app-muted">
                Active Orders
              </p>

              <p className="
                text-3xl font-bold mt-2 text-emerald-700
              ">
                {activeCount}
              </p>

            </div>


            <div className="
              bg-white border border-app-border
              rounded-2xl p-5
            ">

              <XCircle
                size={25}
                className="text-red-600 mb-3"
              />

              <p className="text-sm text-app-muted">
                Cancelled Orders
              </p>

              <p className="
                text-3xl font-bold mt-2 text-red-600
              ">
                {cancelledCount}
              </p>

            </div>

          </div>


          {/* Order Filters */}

          <div className="
            bg-white border border-app-border
            rounded-xl p-1 flex gap-1
          ">

            {[
              { value: 'all', label: 'All Orders' },
              { value: 'active', label: 'Active' },
              { value: 'cancelled', label: 'Cancelled' },
            ].map(tab => (

              <button
                key={tab.value}
                type="button"
                disabled={busy}
                onClick={() => setFilter(tab.value)}
                className={`
                  flex-1 rounded-lg px-3 py-3
                  text-xs sm:text-sm font-semibold
                  disabled:opacity-50
                  ${filter === tab.value
                    ? 'bg-emerald-700 text-white'
                    : 'text-app-muted hover:bg-slate-50'}
                `}
              >
                {tab.label}
              </button>

            ))}

          </div>


          {/* Order List */}

          {filteredOrders.length > 0 ? (

            <div className="space-y-4">

              {filteredOrders.map(order => {

                const orderId =
                  order.order_id || order.id

                const cancelled =
                  order.status === 'CANCELLED'

                return (

                  <article
                    key={orderId}
                    className="
                      bg-white border border-app-border
                      rounded-2xl p-5 space-y-4
                    "
                  >

                    <div className="
                      flex flex-wrap items-start
                      justify-between gap-3
                    ">

                      <div className="flex gap-3">

                        <div className="
                          w-11 h-11 rounded-xl
                          bg-emerald-50
                          flex items-center justify-center
                          shrink-0
                        ">
                          <Package
                            size={23}
                            className="text-emerald-700"
                          />
                        </div>

                        <div>
                          <h3 className="font-bold text-sm">
                            Order #{String(orderId).slice(0, 8)}
                          </h3>

                          <p className="
                            text-xs text-app-muted mt-1
                          ">
                            {formatDate(order.created_at)}
                          </p>
                        </div>

                      </div>


                      <span className={`
                        rounded-full px-3 py-1
                        text-xs font-semibold
                        ${cancelled
                          ? 'bg-red-50 text-red-700'
                          : order.status === 'PLACED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'}
                      `}>
                        {order.status}
                      </span>

                    </div>


                    <div className="
                      bg-slate-50 rounded-xl p-3
                      space-y-2
                    ">

                      <p className="
                        text-xs text-app-muted
                        flex items-start gap-2
                      ">
                        <MapPin
                          size={16}
                          className="shrink-0"
                        />

                        {order.delivery_address ||
                          'Address unavailable'}
                      </p>


                      {order.status === 'PLACED' && (

                        <p className="
                          text-xs text-app-muted
                          flex items-center gap-2
                        ">
                          <Clock size={16} />

                          Recorded delivery estimate:
                          {' '}
                          {order.eta_minutes} minutes
                        </p>

                      )}


                      {cancelled && order.cancelled_at && (

                        <p className="text-xs text-red-700">
                          Cancelled:
                          {' '}
                          {formatDate(order.cancelled_at)}
                        </p>

                      )}

                    </div>


                    <div className="
                      flex flex-wrap justify-between
                      items-center gap-3
                    ">

                      <div>
                        <p className="text-xs text-app-muted">
                          Order Total
                        </p>

                        <p className="
                          text-xl font-bold text-emerald-700
                        ">
                          {formatAmount(order.total)}
                        </p>
                      </div>


                      <button
                        type="button"
                        disabled={busy || !orderId}
                        onClick={() => handleViewOrder(order)}
                        className="
                          bg-emerald-700 text-white
                          rounded-xl px-4 py-3
                          text-sm font-semibold
                          flex items-center gap-2
                          disabled:opacity-50
                        "
                      >
                        View Details
                        <ChevronRight size={18} />
                      </button>

                    </div>

                  </article>

                )
              })}

            </div>

          ) : (

            <div className="
              bg-white border border-app-border
              rounded-2xl p-12 text-center space-y-4
            ">

              <Package
                size={44}
                className="mx-auto text-app-muted"
              />

              <h2 className="font-heading font-bold text-lg">
                {error
                  ? 'Order history unavailable'
                  : 'No orders found'}
              </h2>

              <p className="text-sm text-app-muted">
                {error
                  ? 'Refresh to retrieve your orders.'
                  : filter === 'all'
                    ? 'Your placed orders will appear here.'
                    : 'No orders match the selected filter.'}
              </p>

              {!error && filter === 'all' && (

                <button
                  type="button"
                  onClick={() => navigate('/explore')}
                  className="
                    bg-emerald-700 text-white
                    rounded-xl px-5 py-3
                    text-sm font-semibold
                  "
                >
                  Explore Food
                </button>

              )}

            </div>

          )}

        </>

      )}

      <p className="text-xs text-app-muted">
        Orders are simulated using the FoodPilot AI dataset.
        Tracking displays recorded backend status,
        not live delivery driver locations.
      </p>

    </div>
  )
}


export default OrdersPage
