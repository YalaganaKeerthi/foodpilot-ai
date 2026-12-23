import { useState } from 'react'
import SafetyIndicator from '../safeplate/SafetyIndicator'

import {
  Clock,
  Store,
  ShoppingCart,
  Utensils,
  AlertTriangle,
  LoaderCircle,
  Check,
} from 'lucide-react'

function FoodRecommendationCard({
  dish,
  budget = null,
  onAddToCart,
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [error, setError] = useState('')
  const [imageFailed, setImageFailed] = useState(false)

  const price = dish.price ?? dish.unit_price
  const isVeg = dish.veg_type === 'veg'
  const isVegan = dish.veg_type === 'vegan'

  const allergens = Array.isArray(dish.allergens)
    ? dish.allergens
    : null

  const hasPrice =
    typeof price === 'number' &&
    Number.isFinite(price) &&
    price >= 0

  const withinBudget =
    budget !== null &&
    hasPrice &&
    price <= budget

  const isBlocked = dish.safety?.allowed === false

  const isVerified = dish.safety?.allowed === true

  const canAdd =
    typeof onAddToCart === 'function' &&
    Boolean(dish.dish_id) &&
    hasPrice &&
    isVerified

  async function handleAddToCart() {
    if (!canAdd || isAdding) return

    setIsAdding(true)
    setError('')

    try {
      await onAddToCart(dish)
      setAdded(true)
    } catch {
      setError('Unable to add item. Please try again.')
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <article className="
      bg-white rounded-2xl
      border border-app-border
      overflow-hidden shadow-sm
      hover:shadow-md transition-shadow
      min-w-0
    ">

      {/* Food Image */}

      <div className="
        h-40 sm:h-44
        bg-emerald-50
        flex items-center justify-center
        overflow-hidden
      ">

        {dish.image_url && !imageFailed ? (

          <img
            src={dish.image_url}
            alt={dish.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />

        ) : (

          <div className="
            flex flex-col items-center gap-2
            text-emerald-600
          ">

            <Utensils size={42} />

            <span className="text-xs font-medium">
              FoodPilot AI
            </span>

          </div>

        )}

      </div>

      {/* Food Information */}

      <div className="p-4 space-y-3">

        {/* Dietary Type and ETA */}

        <div className="
          flex items-center justify-between
          flex-wrap gap-2
        ">

          <div className="
            flex items-center gap-2
          ">

            <span className={`
              w-4 h-4 border rounded-sm
              flex items-center justify-center
              ${
                isVeg || isVegan
                  ? 'border-green-600'
                  : dish.veg_type === 'non_veg'
                    ? 'border-red-600'
                    : 'border-slate-400'
              }
            `}>

              <span className={`
                w-2 h-2 rounded-full
                ${
                  isVeg || isVegan
                    ? 'bg-green-600'
                    : dish.veg_type === 'non_veg'
                      ? 'bg-red-600'
                      : 'bg-slate-400'
                }
              `} />

            </span>

            <span className="
              text-xs font-medium
              text-app-muted
            ">
              {
                isVegan
                  ? 'Vegan'
                  : isVeg
                    ? 'Vegetarian'
                    : dish.veg_type === 'non_veg'
                      ? 'Non-vegetarian'
                      : 'Diet not specified'
              }
            </span>

          </div>

          {dish.eta_minutes != null && (

            <span className="
              flex items-center gap-1
              text-xs text-app-muted
            ">
              <Clock size={14} />
              {dish.eta_minutes} min
            </span>

          )}

        </div>

        {/* Dish Name */}

        <h3 className="
          font-heading font-bold
          text-base text-app-text
          wrap-break-word
        ">
          {dish.name}
        </h3>

        {/* Restaurant Name */}

        <div className="
          flex items-center gap-2
          text-xs text-app-muted
        ">

          <Store size={15} className="shrink-0" />

          <span>
            {dish.restaurant_name || 'Restaurant'}
          </span>

        </div>

        {/* Description */}

        {dish.description && (

          <p className="
            text-xs text-app-muted
            leading-relaxed line-clamp-2
          ">
            {dish.description}
          </p>

        )}

        {/* Price and Budget */}

        <div className="
          flex items-center justify-between
          flex-wrap gap-2
        ">

          <span className="
            text-2xl font-heading
            font-extrabold text-brand-700
          ">
            {hasPrice ? `₹${price}` : 'Price unavailable'}
          </span>

          {budget !== null && hasPrice && (

            <span className={`
              text-[11px] font-semibold
              rounded-full px-2.5 py-1
              ${
                withinBudget
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }
            `}>
              {
                withinBudget
                  ? 'Within item budget'
                  : 'Above budget'
              }
            </span>

          )}

        </div>

        {/* Declared Allergens */}

        <div className="
          border-t border-app-border pt-3
        ">

          {allergens === null ? (

            <p className="
              text-xs text-amber-700
              flex items-center gap-2
            ">
              <AlertTriangle size={15} />
              Allergen information unavailable
            </p>

          ) : allergens.length > 0 ? (

            <div>

              <p className="
                flex items-center gap-2
                text-xs font-semibold
                text-amber-700 mb-2
              ">
                <AlertTriangle size={15} />
                Declared allergens
              </p>

              <div className="flex flex-wrap gap-1.5">

                {allergens.map((allergen, index) => (

                  <span
                    key={`${allergen}-${index}`}
                    className="
                      bg-amber-50 text-amber-700
                      rounded-full px-2 py-1
                      text-[11px] capitalize
                    "
                  >
                    {allergen}
                  </span>

                ))}

              </div>

            </div>

          ) : (

            <p className="text-xs text-app-muted">
              No allergens declared in menu data
            </p>

          )}

        </div>
        {/* SafePlate Safety Validation */}

        <SafetyIndicator safety={dish.safety} />
        {/* Add to Cart */}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!canAdd || isAdding || added}
          className={`
            w-full rounded-xl px-4 py-3
            flex items-center justify-center
            gap-2 text-sm font-semibold
            transition-colors cursor-pointer
            disabled:cursor-not-allowed
            ${
              added
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50'
            }
          `}
        >

          {isAdding ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Adding...
            </>
          ) : added ? (
            <>
              <Check size={18} />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart size={18} />
              {
                isBlocked
                    ? 'Ordering blocked'
                    : !isVerified
                        ? 'Safety check required'
                        : 'Add to Cart'
              }
            </>
          )}

        </button>

        {error && (

          <p
            role="alert"
            className="text-xs text-red-600"
          >
            {error}
          </p>

        )}

      </div>

    </article>
  )
}

export default FoodRecommendationCard