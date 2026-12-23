import { Utensils } from 'lucide-react'
import FoodRecommendationCard from './FoodRecommendationCard'
import SafetySummary from '../safeplate/SafetySummary'

function FoodRecommendationList({
  dishes = [],
  budget = null,
  onAddToCart,
}) {
  if (!Array.isArray(dishes) || dishes.length === 0) {
    return null
  }

  return (
    <section className="space-y-4">

      <div className="
        flex items-center justify-between
        flex-wrap gap-2
      ">

        <div className="
          flex items-center gap-2
          text-brand-700
        ">

          <Utensils size={19} />

          <h3 className="
            text-sm font-heading font-bold
          ">
            Recommended meals
          </h3>

        </div>

        <span className="
          text-xs text-app-muted
        ">
          {dishes.length} results
        </span>

      </div>
      <SafetySummary dishes={dishes} />
      <div className="
        grid grid-cols-1
        sm:grid-cols-2 gap-4
      ">

        {dishes.map((dish) => (

          <FoodRecommendationCard
            key={dish.dish_id}
            dish={dish}
            budget={budget}
            onAddToCart={onAddToCart}
          />

        ))}

      </div>

      <p className="
        text-[11px] text-app-muted
        leading-relaxed
      ">
        Prices and delivery estimates may change.
        Review ingredients and safety information
        before placing an order.
      </p>

    </section>
  )
}

export default FoodRecommendationList