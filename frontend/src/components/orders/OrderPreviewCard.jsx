
import { useState, useEffect } from 'react'

import {
  ShoppingBag,
  MapPin,
  Clock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react'


function OrderPreviewCard({
  preview,
  onConfirm,
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [extraConfirmed, setExtraConfirmed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const cart = preview?.cart
  const expiresAt = Date.parse(preview?.expires_at)

  const expired =
    !Number.isFinite(expiresAt) ||
    now >= expiresAt

  const remainingSeconds = expired
    ? 0
    : Math.ceil((expiresAt - now) / 1000)

  const requiresExtra =
    preview?.requires_extra_confirmation === true ||
    Number(cart?.total) > 2000

  const canConfirm =
    preview?.status === 'AWAITING_CONFIRMATION' &&
    Boolean(preview?.confirmation_id) &&
    cart?.all_items_safe === true &&
    cart?.within_budget === true &&
    confirmed &&
    (!requiresExtra || extraConfirmed) &&
    !expired &&
    !isSubmitting &&
    !completed &&
    typeof onConfirm === 'function'


  async function handleConfirm() {
    if (!canConfirm || Date.now() >= expiresAt) return

    setIsSubmitting(true)
    setError('')

    try {
      await onConfirm(
        preview.confirmation_id,
        true,
        requiresExtra ? extraConfirmed : false
      )

      setCompleted(true)
    } catch {
      setError(
        'Unable to confirm the order. Check your order history before retrying.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }


  if (!cart) return null

  return (
    <section className="
      bg-white border border-app-border
      rounded-2xl overflow-hidden shadow-sm
    ">

      {/* Header */}

      <div className="
        bg-emerald-50 border-b border-emerald-100
        p-4 flex items-center gap-3
      ">
        <ShoppingBag
          size={24}
          className="text-emerald-700"
        />

        <div>
          <h3 className="font-heading font-bold text-app-text">
            Review Your Order
          </h3>

          <p className="text-xs text-app-muted">
            Your order has not been placed yet.
          </p>
        </div>
      </div>


      <div className="p-4 space-y-4">

        {/* Order Items */}

        <div className="space-y-3">

          {(cart.items || []).map(item => (

            <div
              key={item.dish_id}
              className="
                flex justify-between gap-3
                text-sm border-b border-app-border pb-3
              "
            >
              <div>
                <p className="font-semibold text-app-text">
                  {item.name}
                </p>

                <p className="text-xs text-app-muted">
                  Quantity: {item.quantity}
                </p>
              </div>

              <span className="font-semibold">
                ₹{item.subtotal}
              </span>
            </div>

          ))}

        </div>


        {/* Total */}

        <div className="flex justify-between items-center">

          <span className="font-semibold">
            Order Total
          </span>

          <span className="
            text-2xl font-heading font-extrabold
            text-emerald-700
          ">
            ₹{cart.total}
          </span>

        </div>


        {/* Delivery Address */}

        <div className="
          bg-slate-50 rounded-xl p-3
          flex items-start gap-3
        ">
          <MapPin
            size={19}
            className="text-emerald-700 shrink-0"
          />

          <div>
            <p className="text-xs font-semibold">
              Delivery Address
            </p>

            <p className="text-sm text-app-muted mt-1">
              {preview.delivery_address}
            </p>
          </div>
        </div>


        {/* Estimated Delivery */}

        <div className="
          flex items-center gap-2
          text-sm text-app-muted
        ">
          <Clock size={18} />

          Estimated delivery: {cart.eta_minutes} minutes
        </div>


        {/* Safety Validation */}

        {cart.all_items_safe === true &&
          cart.within_budget === true && (

          <div className="
            bg-emerald-50 text-emerald-700
            rounded-xl p-3 text-xs
            flex items-start gap-2
          ">
            <ShieldCheck size={19} className="shrink-0" />

            <span>
              Cart passed the backend dietary, declared
              allergen and budget checks. Review ingredients
              and possible cross-contact before ordering.
            </span>
          </div>

        )}


        {/* Confirmation Expiry */}

        {!completed && (

          <div className={`
            rounded-xl p-3 text-xs font-semibold
            ${expired
              ? 'bg-red-50 text-red-700'
              : 'bg-amber-50 text-amber-700'}
          `}>
            {expired
              ? 'Preview expired. Request a new order preview.'
              : `Confirmation expires in ${
                  Math.floor(remainingSeconds / 60)
                }m ${remainingSeconds % 60}s`}
          </div>

        )}


        {/* Explicit User Confirmation */}

        <label className="
          flex items-start gap-3
          text-sm cursor-pointer
        ">
          <input
            type="checkbox"
            checked={confirmed}
            disabled={expired || completed || isSubmitting}
            onChange={event =>
              setConfirmed(event.target.checked)
            }
            className="mt-1 accent-emerald-700"
          />

          <span>
            I have reviewed the items, total price and
            delivery address, and I approve this order.
          </span>
        </label>


        {/* Extra Confirmation Above Rs. 2000 */}

        {requiresExtra && (

          <div className="
            bg-amber-50 border border-amber-200
            rounded-xl p-3 space-y-3
          ">

            <div className="
              flex items-center gap-2
              text-amber-700 text-sm font-semibold
            ">
              <AlertTriangle size={18} />

              Additional confirmation required
            </div>

            <label className="
              flex items-start gap-3 text-sm
            ">
              <input
                type="checkbox"
                checked={extraConfirmed}
                disabled={
                  expired || completed || isSubmitting
                }
                onChange={event =>
                  setExtraConfirmed(event.target.checked)
                }
                className="mt-1 accent-emerald-700"
              />

              <span>
                I explicitly approve this order above ₹2,000.
              </span>
            </label>

          </div>

        )}


        {/* Confirm Order Button */}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!canConfirm}
          className="
            w-full bg-emerald-700 text-white
            rounded-xl px-4 py-3
            font-semibold text-sm
            flex items-center justify-center gap-2
            hover:bg-emerald-800
            disabled:opacity-50
            disabled:cursor-not-allowed
            transition-colors
          "
        >

          {isSubmitting ? (

            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Confirming Order...
            </>

          ) : completed ? (

            <>
              <CheckCircle2 size={18} />
              Order Confirmed
            </>

          ) : (

            <>
              <ShoppingBag size={18} />
              Confirm Order — ₹{cart.total}
            </>

          )}

        </button>


        {error && (

          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>

        )}

      </div>

    </section>
  )
}


export default OrderPreviewCard
