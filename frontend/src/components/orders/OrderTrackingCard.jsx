
import { useState } from 'react'

import {
  Truck,
  Clock,
  MapPin,
  RefreshCw,
  XCircle,
  AlertTriangle,
  LoaderCircle,
} from 'lucide-react'


function OrderTrackingCard({
  order,
  onRefresh,
  onCancel,
}) {
  const [currentOrder, setCurrentOrder] = useState(order)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  if (!currentOrder?.order_id) return null

  const cancelled =
    currentOrder.status === 'CANCELLED'

  const canCancel =
    currentOrder.status === 'PLACED' &&
    typeof onCancel === 'function'


  async function handleRefresh() {
    if (busy || typeof onRefresh !== 'function') return

    setBusy('refresh')
    setError('')

    try {
      const result = await onRefresh(
        currentOrder.order_id
      )

      setCurrentOrder(result)
    } catch {
      setError('Unable to refresh order status.')
    } finally {
      setBusy('')
    }
  }


  async function handleCancel() {
    if (!canCancel || !confirmed || busy) return

    setBusy('cancel')
    setError('')

    try {
      const result = await onCancel(
        currentOrder.order_id,
        true
      )

      setCurrentOrder(previous => ({
        ...previous,
        ...result,
        eta_minutes: 0,
      }))

      setShowConfirmation(false)
      setConfirmed(false)

    } catch {
      setError(
        'Unable to cancel the order. Refresh its status before retrying.'
      )
    } finally {
      setBusy('')
    }
  }


  return (
    <section className="
      bg-white border border-app-border
      rounded-2xl overflow-hidden shadow-sm
    ">

      <div className="
        bg-slate-50 border-b border-app-border
        p-4 flex items-center gap-3
      ">

        <Truck
          size={24}
          className="text-emerald-700"
        />

        <div>

          <h3 className="font-heading font-bold">
            Order Tracking
          </h3>

          <p className="text-xs text-app-muted">
            Recorded order status
          </p>

        </div>

      </div>


      <div className="p-4 space-y-4">

        <p className="font-mono text-xs break-all">
          {currentOrder.order_id}
        </p>


        <div className="flex justify-between items-center">

          <span className="text-sm text-app-muted">
            Status
          </span>

          <span className={`
            rounded-full px-3 py-1
            text-xs font-semibold
            ${cancelled
              ? 'bg-red-50 text-red-700'
              : 'bg-emerald-50 text-emerald-700'}
          `}>
            {currentOrder.status}
          </span>

        </div>


        <div className="flex justify-between">

          <span className="text-sm text-app-muted">
            Total
          </span>

          <span className="font-bold">
            ₹{currentOrder.total}
          </span>

        </div>


        {!cancelled && (

          <div className="
            flex items-center gap-2
            text-sm text-app-muted
          ">
            <Clock size={18} />

            Estimated delivery: {currentOrder.eta_minutes} minutes
          </div>

        )}


        <div className="
          flex items-start gap-2
          text-sm text-app-muted
        ">
          <MapPin size={18} className="shrink-0" />

          {currentOrder.delivery_address}
        </div>


        <p className="text-xs text-app-muted">
          Delivery estimates are based on stored order data.
          Live driver location is not available.
        </p>


        {typeof onRefresh === 'function' && (

          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={handleRefresh}
            className="
              w-full border border-app-border
              rounded-xl py-3
              flex items-center justify-center gap-2
              text-sm font-semibold
              hover:bg-slate-50
              disabled:opacity-50
            "
          >
            <RefreshCw
              size={17}
              className={
                busy === 'refresh' ? 'animate-spin' : ''
              }
            />

            Refresh Status
          </button>

        )}


        {canCancel && !showConfirmation && (

          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => setShowConfirmation(true)}
            className="
              w-full border border-red-200
              text-red-700 rounded-xl py-3
              flex items-center justify-center gap-2
              text-sm font-semibold
              hover:bg-red-50
              disabled:opacity-50
            "
          >
            <XCircle size={18} />

            Cancel Order
          </button>

        )}


        {canCancel && showConfirmation && (

          <div className="
            bg-red-50 border border-red-200
            rounded-xl p-3 space-y-3
          ">

            <div className="
              flex items-center gap-2
              text-red-700 font-semibold text-sm
            ">
              <AlertTriangle size={18} />

              Confirm Cancellation
            </div>


            <label className="
              flex items-start gap-2 text-sm
            ">
              <input
                type="checkbox"
                checked={confirmed}
                disabled={Boolean(busy)}
                onChange={event =>
                  setConfirmed(event.target.checked)
                }
                className="mt-1 accent-red-600"
              />

              I explicitly confirm that I want to cancel
              this order.
            </label>


            <div className="flex gap-2">

              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => {
                  setShowConfirmation(false)
                  setConfirmed(false)
                }}
                className="
                  flex-1 bg-white border border-red-200
                  rounded-lg py-2 text-xs font-semibold
                "
              >
                Keep Order
              </button>


              <button
                type="button"
                disabled={!confirmed || Boolean(busy)}
                onClick={handleCancel}
                className="
                  flex-1 bg-red-600 text-white
                  rounded-lg py-2 text-xs font-semibold
                  flex items-center justify-center gap-2
                  disabled:opacity-50
                "
              >

                {busy === 'cancel' && (
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />
                )}

                Confirm Cancel

              </button>

            </div>

          </div>

        )}


        {error && (

          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>

        )}

      </div>

    </section>
  )
}


export default OrderTrackingCard
