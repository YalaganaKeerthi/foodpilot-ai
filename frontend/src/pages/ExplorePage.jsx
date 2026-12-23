
import { useState, useEffect, useCallback } from 'react'

import {
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Store,
  Utensils,
  Star,
  ArrowLeft,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

import {
  searchFood,
  getRestaurants,
  getRestaurantMenu,
} from '../services/commerceService'

import {
  normalizeSearchDishes,
} from '../services/genieService'

import {
  addToCart,
} from '../services/cartService'

import FoodRecommendationList from
  '../components/food/FoodRecommendationList'


const CUISINES = [
  'South Indian',
  'North Indian',
  'Chinese',
  'Italian',
  'Street Food',
  'Continental',
  'Fast Food',
  'Desserts',
]

const INPUT_STYLE = `
  w-full border border-app-border rounded-xl
  px-3 py-2.5 bg-white text-sm
  focus:outline-none focus:ring-2
  focus:ring-emerald-500
`


function ExplorePage() {
  const { user } = useAuth()

  const budget = Number(user?.budget || 500)

  const [activeTab, setActiveTab] = useState('dishes')

  const [keyword, setKeyword] = useState('')
  const [cuisine, setCuisine] = useState('')
  const [maxPrice, setMaxPrice] = useState(budget)
  const [maxEta, setMaxEta] = useState('')
  const [minRating, setMinRating] = useState('0')

  const [dishes, setDishes] = useState([])
  const [restaurants, setRestaurants] = useState([])

  const [selectedRestaurant, setSelectedRestaurant] =
    useState(null)

  const [menu, setMenu] = useState([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')


  // Load initial food recommendations.

  useEffect(() => {
    let active = true

    async function loadInitialDishes() {
      setLoading(true)

      try {
        const result = await searchFood({
          max_price: budget,
          limit: 24,
        })

        if (active) {
          setDishes(
            normalizeSearchDishes(result)
              .filter(dish => dish.safety.allowed)
          )
        }

      } catch {
        if (active) {
          setError('Unable to load food recommendations.')
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadInitialDishes()

    return () => {
      active = false
    }

  }, [budget])


  // Search food using selected filters.

  async function handleSearch(event) {
    event?.preventDefault()

    if (loading) return

    setLoading(true)
    setError('')
    setSelectedRestaurant(null)

    try {
      if (activeTab === 'dishes') {

        const result = await searchFood({
          cuisine: cuisine || undefined,

          max_price: Math.min(
            Number(maxPrice) || budget,
            budget
          ),

          max_eta: maxEta
            ? Number(maxEta)
            : undefined,

          min_rating: Number(minRating),

          limit: keyword.trim() ? 100 : 24,
        })

        let results = normalizeSearchDishes(result)
          .filter(dish => dish.safety.allowed)

        if (keyword.trim()) {
          const query = keyword.trim().toLowerCase()

          results = results.filter(dish =>
            dish.name.toLowerCase().includes(query)
          )
        }

        setDishes(results.slice(0, 24))

      } else {

        const result = await getRestaurants({
          cuisine: cuisine || undefined,
          min_rating: Number(minRating),
        })

        if (!Array.isArray(result)) {
          throw new Error('Invalid restaurant response')
        }

        const query = keyword.trim().toLowerCase()

        setRestaurants(
          result.filter(restaurant =>
            restaurant.name.toLowerCase().includes(query)
          )
        )
      }

    } catch {
      setError('Unable to complete your search.')

    } finally {
      setLoading(false)
    }
  }


  // Switch between dishes and restaurants.

  async function handleTabChange(tab) {
    if (loading) return

    setActiveTab(tab)
    setSelectedRestaurant(null)
    setKeyword('')
    setError('')

    if (tab === 'restaurants') {
      setLoading(true)

      try {
        const result = await getRestaurants({
          cuisine: cuisine || undefined,
          min_rating: Number(minRating),
        })

        if (!Array.isArray(result)) {
          throw new Error('Invalid restaurant response')
        }

        setRestaurants(result)

      } catch {
        setError('Unable to load restaurants.')

      } finally {
        setLoading(false)
      }
    }
  }


  // Retrieve a selected restaurant's menu.

  async function handleOpenMenu(restaurant) {
    if (loading) return

    setLoading(true)
    setError('')
    setMenu([])
    setSelectedRestaurant(restaurant)

    try {
      const result = await getRestaurantMenu(
        restaurant.id
      )

      if (!Array.isArray(result)) {
        throw new Error('Invalid restaurant menu')
      }

      const safeMenu = result
        .filter(dish =>
          dish.safety?.allowed === true &&
          Number(dish.price) <= budget
        )
        .map(dish => ({
          ...dish,
          dish_id: dish.id,
          restaurant_id: restaurant.id,
          restaurant_name: restaurant.name,
          cuisine: restaurant.cuisine,
        }))

      setMenu(safeMenu)

    } catch {
      setError('Unable to retrieve restaurant menu.')

    } finally {
      setLoading(false)
    }
  }


  // Add a safe dish to the real backend cart.

  const handleAddToCart = useCallback(async dish => {
    if (
      !dish.dish_id ||
      dish.safety?.allowed !== true
    ) {
      throw new Error('Dish safety validation required')
    }

    return addToCart(dish.dish_id, 1)

  }, [])


  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="
          text-2xl sm:text-3xl
          font-heading font-bold text-app-text
        ">
          Explore Food
        </h1>

        <p className="text-sm text-app-muted mt-1">
          Discover dishes and restaurants in {user?.city}
          {' '}that match your preferences.
        </p>
      </div>


      {/* SafePlate Information */}

      <div className="
        bg-emerald-50 border border-emerald-100
        rounded-2xl p-4
        flex items-start gap-3
      ">
        <ShieldCheck
          size={24}
          className="text-emerald-700 shrink-0"
        />

        <div>
          <p className="
            text-sm font-semibold text-emerald-800
          ">
            SafePlate Protection Enabled
          </p>

          <p className="
            text-xs text-emerald-700 mt-1
          ">
            Diet: {user?.diet} · Budget: ₹{budget}
            {' '}· Declared allergens to avoid:
            {' '}
            {user?.allergens?.join(', ') || 'None specified'}
          </p>

          <p className="text-xs text-emerald-700 mt-1">
            Recommendations use declared ingredient data.
            Cross-contact cannot be guaranteed.
          </p>
        </div>
      </div>


      {/* Navigation Tabs */}

      <div className="
        flex gap-2 bg-white border
        border-app-border rounded-xl p-1
      ">

        <button
          type="button"
          disabled={loading}
          onClick={() => handleTabChange('dishes')}
          className={`
            flex-1 rounded-lg px-4 py-3
            text-sm font-semibold
            flex items-center justify-center gap-2
            disabled:opacity-60
            ${activeTab === 'dishes'
              ? 'bg-emerald-700 text-white'
              : 'text-app-muted hover:bg-slate-50'}
          `}
        >
          <Utensils size={18} />
          Dishes
        </button>


        <button
          type="button"
          disabled={loading}
          onClick={() => handleTabChange('restaurants')}
          className={`
            flex-1 rounded-lg px-4 py-3
            text-sm font-semibold
            flex items-center justify-center gap-2
            disabled:opacity-60
            ${activeTab === 'restaurants'
              ? 'bg-emerald-700 text-white'
              : 'text-app-muted hover:bg-slate-50'}
          `}
        >
          <Store size={18} />
          Restaurants
        </button>

      </div>


      {/* Search and Filters */}

      {!selectedRestaurant && (

        <form
          onSubmit={handleSearch}
          className="
            bg-white border border-app-border
            rounded-2xl p-4 sm:p-5 space-y-4
          "
        >

          <div className="flex items-center gap-2">
            <SlidersHorizontal
              size={19}
              className="text-emerald-700"
            />

            <h2 className="font-semibold">
              Search and Filters
            </h2>
          </div>


          <div className="relative">

            <Search
              size={19}
              className="
                absolute left-3 top-3
                text-app-muted
              "
            />

            <input
              type="search"
              value={keyword}
              onChange={event =>
                setKeyword(event.target.value)
              }
              placeholder={
                activeTab === 'dishes'
                  ? 'Search dishes...'
                  : 'Search restaurants...'
              }
              aria-label="Search"
              className={`${INPUT_STYLE} pl-10`}
            />

          </div>


          <div className="
            grid grid-cols-1 sm:grid-cols-2
            lg:grid-cols-4 gap-4
          ">

            <label className="space-y-1">

              <span className="text-xs font-semibold">
                Cuisine
              </span>

              <select
                value={cuisine}
                onChange={event =>
                  setCuisine(event.target.value)
                }
                className={INPUT_STYLE}
              >
                <option value="">All cuisines</option>

                {CUISINES.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

            </label>


            {activeTab === 'dishes' && (

              <>

                <label className="space-y-1">

                  <span className="text-xs font-semibold">
                    Maximum Price (₹)
                  </span>

                  <input
                    type="number"
                    min="1"
                    max={budget}
                    step="any"
                    required
                    value={maxPrice}
                    onChange={event =>
                      setMaxPrice(event.target.value)
                    }
                    className={INPUT_STYLE}
                  />

                </label>


                <label className="space-y-1">

                  <span className="text-xs font-semibold">
                    Delivery Time
                  </span>

                  <select
                    value={maxEta}
                    onChange={event =>
                      setMaxEta(event.target.value)
                    }
                    className={INPUT_STYLE}
                  >
                    <option value="">Any time</option>
                    <option value="20">Within 20 min</option>
                    <option value="30">Within 30 min</option>
                    <option value="45">Within 45 min</option>
                    <option value="60">Within 60 min</option>
                  </select>

                </label>

              </>

            )}


            <label className="space-y-1">

              <span className="text-xs font-semibold">
                Minimum Rating
              </span>

              <select
                value={minRating}
                onChange={event =>
                  setMinRating(event.target.value)
                }
                className={INPUT_STYLE}
              >
                <option value="0">Any rating</option>
                <option value="3">3.0 and above</option>
                <option value="3.5">3.5 and above</option>
                <option value="4">4.0 and above</option>
                <option value="4.5">4.5 and above</option>
              </select>

            </label>

          </div>


          <button
            type="submit"
            disabled={loading}
            className="
              bg-emerald-700 text-white
              rounded-xl px-5 py-3
              text-sm font-semibold
              flex items-center justify-center gap-2
              w-full sm:w-auto
              hover:bg-emerald-800
              disabled:opacity-50
            "
          >
            <Search size={18} />

            {activeTab === 'dishes'
              ? 'Find Food'
              : 'Find Restaurants'}
          </button>

        </form>

      )}


      {/* Error State */}

      {error && (

        <div
          role="alert"
          className="
            bg-red-50 border border-red-200
            rounded-xl p-4 text-sm text-red-700
            flex items-center gap-2
          "
        >
          <AlertCircle size={20} />
          {error}
        </div>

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
            Loading results...
          </p>
        </div>

      ) : selectedRestaurant ? (

        /* Restaurant Menu */

        <section className="space-y-4">

          <button
            type="button"
            onClick={() => {
              setSelectedRestaurant(null)
              setError('')
            }}
            className="
              flex items-center gap-2
              text-sm font-semibold text-emerald-700
            "
          >
            <ArrowLeft size={18} />
            Back to Restaurants
          </button>


          <div className="
            bg-white border border-app-border
            rounded-2xl p-5
          ">
            <h2 className="
              text-xl font-heading font-bold
            ">
              {selectedRestaurant.name}
            </h2>

            <p className="text-sm text-app-muted mt-1">
              {selectedRestaurant.cuisine}
              {' '}· {selectedRestaurant.city}
            </p>

            <p className="
              text-sm text-emerald-700 mt-3
            ">
              {menu.length} matching menu items
            </p>
          </div>


          {menu.length > 0 ? (

            <FoodRecommendationList
              dishes={menu}
              budget={budget}
              onAddToCart={handleAddToCart}
            />

          ) : (

            <div className="
              bg-white border border-app-border
              rounded-2xl p-8 text-center
              text-sm text-app-muted
            ">
              No menu items match your saved preferences
              and budget.
            </div>

          )}

        </section>

      ) : activeTab === 'dishes' ? (

        /* Food Search Results */

        <section className="space-y-4">

          <h2 className="font-heading font-bold text-lg">
            Food Results ({dishes.length})
          </h2>

          {dishes.length > 0 ? (

            <FoodRecommendationList
              dishes={dishes}
              budget={budget}
              onAddToCart={handleAddToCart}
            />

          ) : (

            <div className="
              bg-white border border-app-border
              rounded-2xl p-10 text-center
            ">
              <Utensils
                size={36}
                className="mx-auto text-app-muted mb-3"
              />

              <p className="font-semibold">
                No matching dishes found
              </p>

              <p className="text-sm text-app-muted mt-2">
                Try changing your search filters.
              </p>
            </div>

          )}

        </section>

      ) : (

        /* Restaurant Search Results */

        <section className="space-y-4">

          <h2 className="font-heading font-bold text-lg">
            Restaurants ({restaurants.length})
          </h2>

          <div className="
            grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-3 gap-4
          ">

            {restaurants.map(restaurant => (

              <article
                key={restaurant.id}
                className="
                  bg-white border border-app-border
                  rounded-2xl p-5 space-y-4
                  hover:shadow-md transition-shadow
                "
              >

                <div className="
                  w-12 h-12 bg-emerald-50
                  rounded-xl flex items-center
                  justify-center
                ">
                  <Store
                    size={25}
                    className="text-emerald-700"
                  />
                </div>


                <div>
                  <h3 className="font-heading font-bold">
                    {restaurant.name}
                  </h3>

                  <p className="text-sm text-app-muted mt-1">
                    {restaurant.cuisine}
                  </p>
                </div>


                <div className="
                  flex justify-between items-center
                ">
                  <span className="
                    flex items-center gap-1
                    text-sm font-semibold
                  ">
                    <Star
                      size={17}
                      className="text-amber-500"
                    />

                    {restaurant.rating}
                  </span>

                  <span className="
                    text-xs font-semibold
                    text-emerald-700 bg-emerald-50
                    px-2 py-1 rounded-full
                  ">
                    {restaurant.is_open
                      ? 'Open'
                      : 'Closed'}
                  </span>
                </div>


                <button
                  type="button"
                  onClick={() => handleOpenMenu(restaurant)}
                  className="
                    w-full bg-emerald-700 text-white
                    rounded-xl py-3 text-sm font-semibold
                    hover:bg-emerald-800
                  "
                >
                  View Menu
                </button>

              </article>

            ))}

          </div>

          {restaurants.length === 0 && (

            <div className="
              bg-white border border-app-border
              rounded-2xl p-8 text-center
              text-sm text-app-muted
            ">
              No matching restaurants found.
            </div>

          )}

        </section>

      )}

    </div>
  )
}


export default ExplorePage
