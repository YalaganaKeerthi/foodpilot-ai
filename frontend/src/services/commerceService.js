
import api from './api'

// Remove empty optional query parameters
function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== ''
    )
  )
}

// Get available restaurants in the user's city
export async function getRestaurants({
  cuisine,
  min_rating = 0,
} = {}) {
  const response = await api.get('/api/restaurants', {
    params: cleanParams({
      cuisine,
      min_rating,
    }),
  })

  return response.data
}

// Get the menu of a specific restaurant
export async function getRestaurantMenu(restaurantId) {
  if (!restaurantId) {
    throw new Error('Restaurant ID is required')
  }

  const response = await api.get(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/menu`
  )

  return response.data
}

// Search for personalized and safety-aware dishes
export async function searchFood({
  cuisine,
  max_price,
  max_eta,
  min_rating = 0,
  min_spice = 0,
  limit = 20,
} = {}) {
  const response = await api.get('/api/search', {
    params: cleanParams({
      cuisine,
      max_price,
      max_eta,
      min_rating,
      min_spice,
      limit,
    }),
  })

  return response.data
}
