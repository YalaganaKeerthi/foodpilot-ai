
import { callMCPTool } from './mcpService'
import { getCart } from './cartService'

// Retrieve dietary preferences and allergens
export async function getSafetyProfile() {
  return callMCPTool('get_user_profile')
}

// Check all dishes in a restaurant
export async function checkRestaurantSafety(
  restaurantId
) {
  if (!restaurantId) {
    throw new Error('Restaurant ID is required')
  }

  return callMCPTool('get_menu', {
    restaurant_id: restaurantId,
    safe_only: false,
  })
}

// Retrieve only dishes allowed by SafePlate
export async function getSafeMenu(restaurantId) {
  if (!restaurantId) {
    throw new Error('Restaurant ID is required')
  }

  return callMCPTool('get_menu', {
    restaurant_id: restaurantId,
    safe_only: true,
  })
}

// Retrieve current cart safety information
export async function checkCartSafety() {
  const cart = await getCart()

  return {
    all_items_safe: cart.all_items_safe,
    within_budget: cart.within_budget,
    total: cart.total,
    budget: cart.budget,
    unsafe_items: cart.items.filter(
      (item) => !item.safety?.allowed
    ),
    requires_extra_confirmation:
      cart.requires_extra_confirmation,
  }
}
