
import api from './api'

import {
  notifyCartChanged,
} from '../utils/cartEvents'


function validateId(value) {
  if (
    typeof value !== 'string' ||
    !value.trim()
  ) {
    throw new Error('Valid ID is required')
  }

  return value.trim()
}


// Generate order preview.

export async function previewOrder(deliveryAddress) {
  if (
    typeof deliveryAddress !== 'string' ||
    !deliveryAddress.trim() ||
    deliveryAddress.trim().length > 500
  ) {
    throw new Error('Valid delivery address is required')
  }

  const response = await api.post(
    '/api/orders/preview',
    {
      delivery_address: deliveryAddress.trim(),
    }
  )

  return response.data
}


// Confirm and place order.

export async function confirmOrder(
  confirmationId,
  confirmed = false,
  extraConfirmed = false
) {
  if (confirmed !== true) {
    throw new Error(
      'Explicit order confirmation is required'
    )
  }

  const response = await api.post(
    '/api/orders/confirm',
    {
      confirmation_id: validateId(confirmationId),
      confirmed: true,
      extra_confirmed: extraConfirmed === true,
    }
  )

  if (response.data?.order_placed === true) {
    notifyCartChanged()
  }

  return response.data
}


// Retrieve order history.

export async function getOrders() {
  const response = await api.get('/api/orders')

  return response.data
}


// Retrieve order details.

export async function getOrder(orderId) {
  const id = validateId(orderId)

  const response = await api.get(
    `/api/orders/${encodeURIComponent(id)}`
  )

  return response.data
}


// Track order status.

export async function trackOrder(orderId) {
  const id = validateId(orderId)

  const response = await api.get(
    `/api/orders/${encodeURIComponent(id)}/track`
  )

  return response.data
}


// Cancel order after explicit approval.

export async function cancelOrder(
  orderId,
  confirmed = false
) {
  const id = validateId(orderId)

  if (confirmed !== true) {
    throw new Error(
      'Explicit cancellation confirmation is required'
    )
  }

  const response = await api.post(
    `/api/orders/${encodeURIComponent(id)}/cancel`,
    {
      confirmed: true,
    }
  )

  return response.data
}