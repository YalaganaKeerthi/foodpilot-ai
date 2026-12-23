
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  ShoppingCart,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  Clock,
  MapPin,
  ArrowRight,
  AlertTriangle,
  LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

import {
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../services/cartService'

import {
  previewOrder,
  confirmOrder,
} from '../services/orderService'

import OrderPreviewCard from
  '../components/orders/OrderPreviewCard'

import OrderSuccessCard from
  '../components/orders/OrderSuccessCard'


function CartPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [cart, setCart] = useState(null)
  const [address, setAddress] = useState(
    user?.address || ''
  )

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const [preview, setPreview] = useState(null)
  const [placedOrder, setPlacedOrder] = useState(null)

  const [showClearConfirmation, setShowClearConfirmation] =
    useState(false)

  const operationLock = useRef(false)


  // Retrieve actual backend cart.

  useEffect(() => {
    let active = true

    async function loadCart() {
      try {
        const result = await getCart()

        if (active) {
          setCart(result)
        }

      } catch {
        if (active) {
          setError('Unable to load your cart.')
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCart()

    return () => {
      active = false
    }
  }, [])


  // Execute cart modifications safely.

  async function runCartAction(action) {
    if (operationLock.current) return

    operationLock.current = true
    setBusy(true)
    setError('')
    setPreview(null)
    setPlacedOrder(null)

    try {
      const result = await action()

      if (result?.cart) {
        setCart(result.cart)
      } else {
        setCart(await getCart())
      }

    } catch {
      setError(
        'Unable to update the cart. Reload the page to verify its current state.'
      )

      try {
        setCart(await getCart())
      } catch {
        setCart(null)
      }

    } finally {
      operationLock.current = false
      setBusy(false)
    }
  }


  // Change item quantity.

  function handleQuantity(item, quantity) {
    if (quantity < 1 || quantity > 50) return

    return runCartAction(() =>
      updateCartItem(item.dish_id, quantity)
    )
  }


  // Remove a selected item.

  function handleRemove(item) {
    return runCartAction(() =>
      removeCartItem(item.dish_id)
    )
  }


  // Clear cart after user approval.

  async function handleClearCart() {
    if (!showClearConfirmation) return

    setShowClearConfirmation(false)

    await runCartAction(() => clearCart())
  }


  // Prepare order preview.

  async function handlePreview(event) {
    event.preventDefault()

    if (operationLock.current) return

    if (
      !cart?.items?.length ||
      cart.all_items_safe !== true ||
      cart.within_budget !== true
    ) {
      setError(
        'Resolve cart safety and budget conflicts before checkout.'
      )

      return
    }

    const deliveryAddress = address.trim()

    if (
      !deliveryAddress ||
      deliveryAddress.length > 500
    ) {
      setError('Please enter a valid delivery address.')
      return
    }

    operationLock.current = true
    setBusy(true)
    setError('')
    setPreview(null)

    try {
      const result = await previewOrder(
        deliveryAddress
      )

      if (
        result?.status !== 'AWAITING_CONFIRMATION' ||
        !result.confirmation_id ||
        result.order_placed !== false
      ) {
        throw new Error('Invalid order preview')
      }

      setPreview(result)

    } catch {
      setError(
        'Unable to prepare your order. Check your cart and try again.'
      )

    } finally {
      operationLock.current = false
      setBusy(false)
    }
  }


  // Place order only after explicit approval.

  async function handleConfirmOrder(
    confirmationId,
    confirmed,
    extraConfirmed
  ) {
    if (operationLock.current) {
      throw new Error('Another operation is running')
    }

    if (
      confirmed !== true ||
      !preview ||
      confirmationId !== preview.confirmation_id
    ) {
      throw new Error('Valid confirmation required')
    }

    if (
      preview.requires_extra_confirmation === true &&
      extraConfirmed !== true
    ) {
      throw new Error('Additional confirmation required')
    }

    operationLock.current = true
    setBusy(true)
    setError('')

    try {
      const result = await confirmOrder(
        confirmationId,
        true,
        extraConfirmed === true
      )

      if (
        result?.order_placed !== true ||
        !result.order_id
      ) {
        throw new Error('Order placement not verified')
      }

      setPlacedOrder(result)
      setPreview(null)

      // Refresh cart separately so a refresh failure
      // does not hide a successfully placed order.

      try {
        setCart(await getCart())
      } catch {
        setCart(null)

        setError(
          'Order placed successfully, but cart refresh failed.'
        )
      }

      return result

    } catch (error) {
      setError(
        'Unable to verify order placement. Check Orders before attempting another checkout.'
      )

      throw error

    } finally {
      operationLock.current = false
      setBusy(false)
    }
  }


  const items = cart?.items || []

  const canCheckout =
    items.length > 0 &&
    cart?.all_items_safe === true &&
    cart?.within_budget === true &&
    !busy


  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div>
        <h1 className="
          text-2xl sm:text-3xl
          font-heading font-bold text-app-text
        ">
          My Cart
        </h1>

        <p className="text-sm text-app-muted mt-1">
          Review your meals before placing an order.
        </p>
      </div>


      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="
            bg-red-50 border border-red-200
            rounded-xl p-4 text-sm text-red-700
          "
        >
          {error}
        </div>
      )}


      {/* Successful Order */}

      {placedOrder && (
        <OrderSuccessCard
          order={placedOrder}
          onTrack={() => navigate('/orders')}
        />
      )}


      {/* Loading State */}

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
            Loading your cart...
          </p>
        </div>

      ) : !cart ? (

        <div className="
          bg-white border border-app-border
          rounded-2xl p-8 text-center
        ">
          <p className="text-sm text-app-muted">
            Cart information is unavailable.
            Please reload the page.
          </p>
        </div>

      ) : items.length === 0 ? (

        /* Empty Cart */

        <div className="
          bg-white border border-app-border
          rounded-2xl p-12 text-center space-y-4
        ">

          <div className="
            w-20 h-20 bg-emerald-50 rounded-full
            mx-auto flex items-center justify-center
          ">
            <ShoppingCart
              size={38}
              className="text-emerald-700"
            />
          </div>

          <h2 className="text-xl font-heading font-bold">
            Your Cart is Empty
          </h2>

          <p className="text-sm text-app-muted">
            Explore food or ask Genie to find meals
            matching your preferences.
          </p>

          <div className="
            flex flex-wrap justify-center gap-3
          ">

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

            <button
              type="button"
              onClick={() => navigate('/genie')}
              className="
                border border-app-border
                rounded-xl px-5 py-3
                text-sm font-semibold
              "
            >
              Ask Genie
            </button>

          </div>

        </div>

      ) : (

        <div className="
          grid grid-cols-1 xl:grid-cols-3 gap-6
          items-start
        ">

          {/* Cart Items */}

          <section className="
            xl:col-span-2 space-y-4
          ">

            <div className="
              bg-white border border-app-border
              rounded-2xl p-5 space-y-4
            ">

              <div className="
                flex justify-between items-center gap-3
              ">

                <h2 className="
                  font-heading font-bold
                  flex items-center gap-2
                ">
                  <ShoppingBag
                    size={21}
                    className="text-emerald-700"
                  />

                  Selected Items ({cart.item_count})
                </h2>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setShowClearConfirmation(true)
                  }
                  className="
                    text-xs font-semibold text-red-700
                    flex items-center gap-1
                    disabled:opacity-50
                  "
                >
                  <Trash2 size={15} />
                  Clear Cart
                </button>

              </div>


              {/* Clear Cart Confirmation */}

              {showClearConfirmation && (

                <div className="
                  bg-red-50 border border-red-200
                  rounded-xl p-4 space-y-3
                ">

                  <p className="
                    text-sm font-semibold text-red-800
                  ">
                    Remove all items from your cart?
                  </p>

                  <div className="flex gap-2">

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        setShowClearConfirmation(false)
                      }
                      className="
                        bg-white border border-red-200
                        rounded-lg px-4 py-2 text-xs
                        font-semibold
                      "
                    >
                      Keep Items
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleClearCart}
                      className="
                        bg-red-600 text-white
                        rounded-lg px-4 py-2
                        text-xs font-semibold
                        disabled:opacity-50
                      "
                    >
                      Clear All Items
                    </button>

                  </div>

                </div>

              )}


              {items.map(item => (

                <article
                  key={item.dish_id}
                  className="
                    border border-app-border
                    rounded-xl p-4 space-y-3
                  "
                >

                  <div className="
                    flex justify-between gap-3
                  ">

                    <div>
                      <h3 className="font-semibold">
                        {item.name}
                      </h3>

                      <p className="
                        text-xs text-app-muted mt-1
                      ">
                        {item.restaurant_name}
                      </p>

                      <p className="
                        text-sm font-semibold mt-2
                      ">
                        ₹{item.unit_price} each
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemove(item)}
                      aria-label={`Remove ${item.name}`}
                      className="
                        text-red-600 self-start
                        p-2 rounded-lg hover:bg-red-50
                        disabled:opacity-50
                      "
                    >
                      <Trash2 size={19} />
                    </button>

                  </div>


                  <div className="
                    flex flex-wrap gap-2 items-center
                  ">

                    <span className={`
                      text-xs font-semibold
                      rounded-full px-3 py-1
                      ${item.safety?.allowed === true
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'}
                    `}>
                      {item.safety?.allowed === true
                        ? 'Passed safety checks'
                        : 'Blocked'}
                    </span>

                    <span className="
                      text-xs text-app-muted
                    ">
                      {item.veg_type}
                    </span>

                  </div>


                  <p className="text-xs text-app-muted">
                    Declared allergens:
                    {' '}
                    {Array.isArray(item.allergens)
                      ? item.allergens.join(', ') ||
                        'None listed'
                      : 'Unknown'}
                  </p>


                  {item.safety?.allowed !== true && (

                    <p className="
                      text-xs text-red-700
                      bg-red-50 rounded-lg p-2
                    ">
                      {item.safety?.reasons?.join(', ') ||
                        'Safety validation failed'}
                    </p>

                  )}


                  <div className="
                    flex justify-between items-center
                  ">

                    <div className="
                      flex items-center
                      border border-app-border
                      rounded-lg overflow-hidden
                    ">

                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        disabled={
                          busy || item.quantity <= 1
                        }
                        onClick={() =>
                          handleQuantity(
                            item,
                            item.quantity - 1
                          )
                        }
                        className="
                          p-2 hover:bg-slate-50
                          disabled:opacity-40
                        "
                      >
                        <Minus size={17} />
                      </button>

                      <span className="
                        px-4 text-sm font-bold
                      ">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        disabled={
                          busy || item.quantity >= 50
                        }
                        onClick={() =>
                          handleQuantity(
                            item,
                            item.quantity + 1
                          )
                        }
                        className="
                          p-2 hover:bg-slate-50
                          disabled:opacity-40
                        "
                      >
                        <Plus size={17} />
                      </button>

                    </div>

                    <span className="
                      text-lg font-bold text-emerald-700
                    ">
                      ₹{item.subtotal}
                    </span>

                  </div>

                </article>

              ))}

            </div>


            {/* Continue Shopping */}

            <button
              type="button"
              disabled={busy}
              onClick={() => navigate('/explore')}
              className="
                text-sm font-semibold text-emerald-700
                flex items-center gap-2
                disabled:opacity-50
              "
            >
              <Plus size={18} />
              Add More Food
            </button>

          </section>


          {/* Checkout Summary */}

          <section className="space-y-4">

            <div className="
              bg-white border border-app-border
              rounded-2xl p-5 space-y-4
            ">

              <h2 className="font-heading font-bold text-lg">
                Order Summary
              </h2>

              <div className="
                flex justify-between text-sm
              ">
                <span className="text-app-muted">
                  Total Items
                </span>

                <span className="font-semibold">
                  {cart.item_count}
                </span>
              </div>

              <div className="
                flex justify-between text-sm
              ">
                <span className="text-app-muted">
                  Saved Budget
                </span>

                <span className="font-semibold">
                  ₹{cart.budget}
                </span>
              </div>

              <div className="
                flex justify-between text-sm
              ">
                <span className="text-app-muted">
                  Remaining Budget
                </span>

                <span className={`
                  font-semibold
                  ${cart.within_budget
                    ? 'text-emerald-700'
                    : 'text-red-700'}
                `}>
                  ₹{cart.remaining_budget}
                </span>
              </div>

              <div className="
                border-t border-app-border pt-4
                flex justify-between items-center
              ">
                <span className="font-semibold">
                  Total Amount
                </span>

                <span className="
                  text-2xl font-bold text-emerald-700
                ">
                  ₹{cart.total}
                </span>
              </div>

              <p className="
                flex items-center gap-2
                text-sm text-app-muted
              ">
                <Clock size={18} />

                Estimated delivery:
                {' '}{cart.eta_minutes} minutes
              </p>


              {/* Safety Status */}

              <div className={`
                rounded-xl p-3
                flex items-start gap-2 text-xs
                ${cart.all_items_safe === true
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'}
              `}>

                {cart.all_items_safe === true
                  ? <ShieldCheck size={20} className="shrink-0" />
                  : <ShieldAlert size={20} className="shrink-0" />}

                <span>
                  {cart.all_items_safe === true
                    ? 'Cart passed declared allergen and dietary checks.'
                    : 'Safety conflicts detected. Remove blocked items before checkout.'}
                </span>

              </div>


              {/* Budget Status */}

              <div className={`
                rounded-xl p-3
                flex items-center gap-2 text-xs
                ${cart.within_budget === true
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'}
              `}>

                <Wallet size={19} />

                {cart.within_budget === true
                  ? 'Order is within your saved budget.'
                  : 'Budget exceeded. Reduce cart total before checkout.'}

              </div>


              {cart.requires_extra_confirmation && (

                <div className="
                  bg-amber-50 text-amber-800
                  rounded-xl p-3 text-xs
                  flex items-start gap-2
                ">
                  <AlertTriangle
                    size={19}
                    className="shrink-0"
                  />

                  Additional confirmation is required
                  for orders above ₹2,000.
                </div>

              )}


              {/* Delivery Address */}

              <form
                onSubmit={handlePreview}
                className="space-y-3"
              >

                <label className="block space-y-2">

                  <span className="
                    flex items-center gap-2
                    text-sm font-semibold
                  ">
                    <MapPin
                      size={18}
                      className="text-emerald-700"
                    />

                    Delivery Address
                  </span>

                  <textarea
                    required
                    rows={3}
                    maxLength={500}
                    disabled={busy}
                    value={address}
                    onChange={event => {
                      setAddress(event.target.value)
                      setPreview(null)
                    }}
                    placeholder="Enter delivery address"
                    className="
                      w-full border border-app-border
                      rounded-xl p-3 text-sm
                      focus:outline-none
                      focus:ring-2 focus:ring-emerald-500
                    "
                  />

                </label>

                <button
                  type="submit"
                  disabled={
                    !canCheckout || !address.trim()
                  }
                  className="
                    w-full bg-emerald-700 text-white
                    rounded-xl px-4 py-3
                    flex items-center justify-center gap-2
                    text-sm font-semibold
                    hover:bg-emerald-800
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                  "
                >

                  {busy ? (

                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                  ) : (

                    <ArrowRight size={18} />

                  )}

                  Review Order

                </button>

              </form>


              <p className="text-xs text-app-muted">
                No order is placed until you explicitly
                confirm the order preview.
                Ingredient cross-contact cannot be verified.
              </p>

            </div>


            {/* Explicit Order Confirmation */}

            {preview && (

              <OrderPreviewCard
                key={preview.confirmation_id}
                preview={preview}
                onConfirm={handleConfirmOrder}
              />

            )}

          </section>

        </div>

      )}

    </div>
  )
}


export default CartPage
