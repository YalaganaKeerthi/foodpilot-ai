
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  UserRound,
  Wallet,
  ShoppingCart,
  Store,
  RefreshCw,
  LoaderCircle,
  Settings,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

import {
  checkRestaurantSafety,
  checkCartSafety,
} from '../services/safetyService'

import {
  getRestaurants,
} from '../services/commerceService'


const DIET_LABELS = {
  veg: 'Vegetarian',
  jain: 'Jain',
  eggetarian: 'Eggetarian',
  nonveg: 'Non-Vegetarian',
}


function SafePlatePage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [restaurants, setRestaurants] = useState([])
  const [restaurantId, setRestaurantId] = useState('')
  const [menu, setMenu] = useState([])
  const [menuChecked, setMenuChecked] = useState(false)
  const [cartSafety, setCartSafety] = useState(null)

  const [loading, setLoading] = useState(true)
  const [checkingMenu, setCheckingMenu] = useState(false)
  const [checkingCart, setCheckingCart] = useState(false)
  const [error, setError] = useState('')


  // Load actual restaurants and cart safety.

  useEffect(() => {
    let active = true

    async function loadSafetyData() {
      try {
        const [restaurantData, cartData] =
          await Promise.all([
            getRestaurants(),
            checkCartSafety(),
          ])

        if (active) {
          setRestaurants(restaurantData)
          setCartSafety(cartData)
        }

      } catch {
        if (active) {
          setError('Unable to load SafePlate data.')
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadSafetyData()

    return () => {
      active = false
    }
  }, [])


  // Check all menu items, including blocked dishes.

  async function handleCheckMenu() {
    if (!restaurantId || checkingMenu) return

    setCheckingMenu(true)
    setError('')
    setMenu([])
    setMenuChecked(false)

    try {
      const result = await checkRestaurantSafety(
        restaurantId
      )

      if (!Array.isArray(result?.menu)) {
        throw new Error('Invalid menu response')
      }

      setMenu(result.menu)
      setMenuChecked(true)

    } catch {
      setError('Unable to check restaurant menu safety.')

    } finally {
      setCheckingMenu(false)
    }
  }


  // Revalidate current cart.

  async function handleCheckCart() {
    if (checkingCart) return

    setCheckingCart(true)
    setError('')
    setCartSafety(null)

    try {
      const result = await checkCartSafety()

      setCartSafety(result)

    } catch {
      setError('Unable to validate your cart.')

    } finally {
      setCheckingCart(false)
    }
  }


  const safeCount = menu.filter(
    dish => dish.safety?.allowed === true
  ).length

  const blockedCount = menu.length - safeCount


  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div>
        <h1 className="
          text-2xl sm:text-3xl
          font-heading font-bold text-app-text
        ">
          SafePlate
        </h1>

        <p className="text-sm text-app-muted mt-1">
          Personalized dietary and allergen protection.
        </p>
      </div>


      {/* Protection Banner */}

      <div className="
        bg-emerald-700 text-white
        rounded-2xl p-6
        flex items-start gap-4
      ">
        <ShieldCheck
          size={42}
          className="shrink-0"
        />

        <div>
          <h2 className="text-xl font-heading font-bold">
            SafePlate Protection Active
          </h2>

          <p className="text-sm text-emerald-100 mt-2">
            Food recommendations and checkout are
            validated against your saved dietary
            preferences and declared allergens.
          </p>
        </div>
      </div>


      {/* User Safety Profile */}

      <section className="
        bg-white border border-app-border
        rounded-2xl p-5 space-y-4
      ">

        <div className="
          flex items-center justify-between gap-3
        ">
          <h2 className="
            font-heading font-bold
            flex items-center gap-2
          ">
            <UserRound
              size={20}
              className="text-emerald-700"
            />
            Your Safety Profile
          </h2>

          <button
            type="button"
            onClick={() => navigate('/preferences')}
            className="
              text-sm font-semibold text-emerald-700
              flex items-center gap-2
            "
          >
            <Settings size={16} />
            Edit
          </button>
        </div>


        <div className="
          grid grid-cols-1 sm:grid-cols-3 gap-4
        ">

          <div className="bg-slate-50 rounded-xl p-4">

            <p className="text-xs text-app-muted">
              Dietary Preference
            </p>

            <p className="font-bold mt-2">
              {DIET_LABELS[user?.diet] || 'Not specified'}
            </p>

          </div>


          <div className="bg-slate-50 rounded-xl p-4">

            <p className="text-xs text-app-muted">
              Declared Allergens
            </p>

            <div className="flex flex-wrap gap-2 mt-2">

              {user?.allergens?.length > 0 ? (

                user.allergens.map((allergen, index) => (
                  <span
                    key={`${allergen}-${index}`}
                    className="
                      bg-amber-100 text-amber-800
                      rounded-full px-3 py-1
                      text-xs font-semibold
                    "
                  >
                    {allergen}
                  </span>
                ))

              ) : (

                <span className="text-sm font-semibold">
                  None specified
                </span>

              )}

            </div>

          </div>


          <div className="bg-slate-50 rounded-xl p-4">

            <p className="
              text-xs text-app-muted
              flex items-center gap-2
            ">
              <Wallet size={16} />
              Order Budget
            </p>

            <p className="
              text-xl font-bold text-emerald-700 mt-2
            ">
              ₹{user?.budget}
            </p>

          </div>

        </div>

      </section>


      {/* Safety Disclaimer */}

      <div className="
        bg-amber-50 border border-amber-200
        rounded-xl p-4 flex items-start gap-3
      ">
        <AlertTriangle
          size={22}
          className="text-amber-700 shrink-0"
        />

        <div>
          <p className="font-semibold text-amber-800 text-sm">
            Important Safety Information
          </p>

          <p className="text-xs text-amber-700 mt-1">
            SafePlate checks declared ingredient and
            allergen data. It cannot verify kitchen
            practices, undeclared ingredients or
            cross-contact. Always confirm ingredients
            with the restaurant if you have a food allergy.
          </p>
        </div>
      </div>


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


      {/* Cart Safety Validation */}

      <section className="
        bg-white border border-app-border
        rounded-2xl p-5 space-y-4
      ">

        <div className="
          flex flex-wrap justify-between
          items-center gap-3
        ">

          <h2 className="
            font-heading font-bold
            flex items-center gap-2
          ">
            <ShoppingCart
              size={20}
              className="text-emerald-700"
            />

            Cart Safety Check
          </h2>


          <button
            type="button"
            disabled={loading || checkingCart}
            onClick={handleCheckCart}
            className="
              border border-app-border
              rounded-lg px-3 py-2
              flex items-center gap-2
              text-xs font-semibold
              disabled:opacity-50
            "
          >
            <RefreshCw
              size={16}
              className={
                checkingCart ? 'animate-spin' : ''
              }
            />

            Revalidate Cart
          </button>

        </div>


        {loading || checkingCart ? (

          <LoaderCircle
            className="
              animate-spin text-emerald-700
              mx-auto my-6
            "
            size={30}
          />

        ) : cartSafety ? (

          <>

            <div className="
              grid grid-cols-1 sm:grid-cols-2 gap-3
            ">

              <div className={`
                rounded-xl p-4
                ${cartSafety.all_items_safe === true
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-red-50 text-red-800'}
              `}>

                <p className="
                  text-sm font-semibold
                  flex items-center gap-2
                ">

                  {cartSafety.all_items_safe === true
                    ? <ShieldCheck size={20} />
                    : <ShieldAlert size={20} />}

                  Dietary & Allergen Check
                </p>

                <p className="text-sm mt-2">
                  {cartSafety.all_items_safe === true
                    ? 'No listed conflicts in current cart'
                    : 'Safety conflicts detected'}
                </p>

              </div>


              <div className={`
                rounded-xl p-4
                ${cartSafety.within_budget === true
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-amber-50 text-amber-800'}
              `}>

                <p className="
                  text-sm font-semibold
                  flex items-center gap-2
                ">
                  <Wallet size={20} />
                  Budget Check
                </p>

                <p className="text-sm mt-2">
                  ₹{cartSafety.total} / ₹{cartSafety.budget}
                </p>

                <p className="text-xs mt-1">
                  {cartSafety.within_budget === true
                    ? 'Within budget'
                    : 'Budget exceeded'}
                </p>

              </div>

            </div>


            {cartSafety.unsafe_items?.length > 0 && (

              <div className="
                bg-red-50 rounded-xl p-4 space-y-3
              ">

                <p className="
                  font-semibold text-sm text-red-800
                ">
                  Blocked Cart Items
                </p>

                {cartSafety.unsafe_items.map(item => (

                  <div
                    key={item.dish_id}
                    className="text-sm text-red-700"
                  >
                    <p className="font-semibold">
                      {item.name}
                    </p>

                    <p className="text-xs mt-1">
                      {item.safety?.reasons?.join(', ') ||
                        'Safety validation failed'}
                    </p>
                  </div>

                ))}

              </div>

            )}


            {cartSafety.requires_extra_confirmation && (

              <p className="
                bg-amber-50 text-amber-800
                rounded-xl p-3 text-sm
              ">
                Orders above ₹2,000 require additional
                explicit confirmation.
              </p>

            )}


            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="
                bg-emerald-700 text-white
                rounded-xl px-4 py-3
                text-sm font-semibold
              "
            >
              Review Cart
            </button>

          </>

        ) : (

          <p className="text-sm text-app-muted">
            Cart safety has not been verified.
          </p>

        )}

      </section>


      {/* Restaurant Menu Safety Scanner */}

      <section className="
        bg-white border border-app-border
        rounded-2xl p-5 space-y-4
      ">

        <h2 className="
          font-heading font-bold
          flex items-center gap-2
        ">
          <Store
            size={20}
            className="text-emerald-700"
          />

          Restaurant Menu Safety Scanner
        </h2>

        <p className="text-sm text-app-muted">
          Select a restaurant to identify menu items
          that match or conflict with your safety profile.
        </p>


        <div className="flex flex-col sm:flex-row gap-3">

          <select
            value={restaurantId}
            disabled={loading || checkingMenu}
            onChange={event => {
              setRestaurantId(event.target.value)
              setMenu([])
              setMenuChecked(false)
            }}
            className="
              flex-1 min-w-0 border border-app-border
              rounded-xl px-3 py-3 text-sm bg-white
            "
          >

            <option value="">
              Select a restaurant
            </option>

            {restaurants.map(restaurant => (

              <option
                key={restaurant.id}
                value={restaurant.id}
              >
                {restaurant.name} — {restaurant.cuisine}
              </option>

            ))}

          </select>


          <button
            type="button"
            disabled={
              !restaurantId || checkingMenu || loading
            }
            onClick={handleCheckMenu}
            className="
              bg-emerald-700 text-white
              rounded-xl px-5 py-3
              text-sm font-semibold
              flex items-center justify-center gap-2
              disabled:opacity-50
            "
          >

            {checkingMenu
              ? <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              : <ShieldCheck size={18} />}

            Check Menu

          </button>

        </div>


        {menuChecked && (

          <>

            <div className="grid grid-cols-3 gap-3">

              <div className="
                bg-slate-50 rounded-xl p-3 text-center
              ">
                <p className="text-2xl font-bold">
                  {menu.length}
                </p>

                <p className="text-xs text-app-muted">
                  Total Dishes
                </p>
              </div>


              <div className="
                bg-emerald-50 rounded-xl p-3 text-center
              ">
                <p className="
                  text-2xl font-bold text-emerald-700
                ">
                  {safeCount}
                </p>

                <p className="text-xs text-emerald-700">
                  Passed Checks
                </p>
              </div>


              <div className="
                bg-red-50 rounded-xl p-3 text-center
              ">
                <p className="
                  text-2xl font-bold text-red-700
                ">
                  {blockedCount}
                </p>

                <p className="text-xs text-red-700">
                  Blocked
                </p>
              </div>

            </div>


            <div className="space-y-3">

              {menu.map(dish => {

                const allowed =
                  dish.safety?.allowed === true

                return (

                  <article
                    key={dish.id || dish.dish_id}
                    className="
                      border border-app-border
                      rounded-xl p-4
                      flex items-start gap-3
                    "
                  >

                    {allowed ? (

                      <CheckCircle2
                        size={22}
                        className="
                          text-emerald-600 shrink-0
                        "
                      />

                    ) : (

                      <ShieldAlert
                        size={22}
                        className="text-red-600 shrink-0"
                      />

                    )}


                    <div className="flex-1 min-w-0">

                      <p className="font-semibold text-sm">
                        {dish.name}
                      </p>

                      <p className="
                        text-xs text-app-muted mt-1
                      ">
                        ₹{dish.price} · {dish.veg_type}
                      </p>

                      <p className="
                        text-xs text-app-muted mt-1
                      ">
                        Declared allergens:
                        {' '}
                        {Array.isArray(dish.allergens)
                          ? dish.allergens.join(', ') ||
                            'None listed'
                          : 'Unknown'}
                      </p>


                      {!allowed && (

                        <p className="
                          text-xs text-red-700 mt-2
                        ">
                          {dish.safety?.reasons?.join(', ') ||
                            'Safety validation unavailable'}
                        </p>

                      )}

                    </div>


                    <span className={`
                      rounded-full px-2 py-1
                      text-xs font-semibold
                      ${allowed
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'}
                    `}>
                      {allowed ? 'Passed' : 'Blocked'}
                    </span>

                  </article>

                )
              })}

              {menu.length === 0 && (
                <p className="text-sm text-app-muted">
                  No menu items were returned.
                </p>
              )}

            </div>

          </>

        )}

      </section>

    </div>
  )
}


export default SafePlatePage
