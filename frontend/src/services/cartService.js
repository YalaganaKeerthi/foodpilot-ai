
import api from './api'

import {
  notifyCartChanged,
} from '../utils/cartEvents'


function validateDishId(dishId) {
  if (
    typeof dishId !== 'string' ||
    !dishId.trim()
  ) {
    throw new Error('Valid dish ID is required')
  }

  return dishId.trim()
}


function validateQuantity(quantity) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 50
  ) {
    throw new Error(
      'Quantity must be an integer between 1 and 50'
    )
  }

  return quantity
}


// Retrieve cart.

export async function getCart() {
  const response = await api.get('/api/cart')

  return response.data
}


// Add dish to cart.

export async function addToCart(
  dishId,
  quantity = 1
) {
  const response = await api.post(
    '/api/cart/add',
    {
      dish_id: validateDishId(dishId),
      quantity: validateQuantity(quantity),
    }
  )

  notifyCartChanged()

  return response.data
}


// Update item quantity.

export async function updateCartItem(
  dishId,
  quantity
) {
  const id = validateDishId(dishId)

  const response = await api.put(
    `/api/cart/${encodeURIComponent(id)}`,
    {
      quantity: validateQuantity(quantity),
    }
  )

  notifyCartChanged()

  return response.data
}


// Remove item.

export async function removeCartItem(dishId) {
  const id = validateDishId(dishId)

  const response = await api.delete(
    `/api/cart/${encodeURIComponent(id)}`
  )

  notifyCartChanged()

  return response.data
}


// Clear cart.

export async function clearCart() {
  const response = await api.delete('/api/cart')

  notifyCartChanged()

  return response.data
}
