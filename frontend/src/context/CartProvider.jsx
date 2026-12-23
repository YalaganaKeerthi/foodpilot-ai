
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'

import { CartContext } from './cartContext.js'

import { useAuth } from '../hooks/useAuth'

import { getCart } from '../services/cartService'

import {
  CART_CHANGED_EVENT,
} from '../utils/cartEvents'



export function CartProvider({ children }) {
  const { user } = useAuth()

  const userId = user?.id

  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requestVersion = useRef(0)


  const refreshCart = useCallback(async () => {
    const version = ++requestVersion.current

    if (!userId) {
      setCart(null)
      setLoading(false)
      setError('')
      return null
    }

    setLoading(true)
    setError('')

    try {
      const result = await getCart()

      if (
        !Array.isArray(result?.items) ||
        !Number.isInteger(result.item_count)
      ) {
        throw new Error('Invalid cart response')
      }

      if (version === requestVersion.current) {
        setCart({
          ...result,
          ownerId: userId,
        })
      }

      return result

    } catch {
      if (version === requestVersion.current) {
        setCart(null)
        setError('Unable to retrieve cart information.')
      }

      return null

    } finally {
      if (version === requestVersion.current) {
        setLoading(false)
      }
    }
  }, [userId])


  useEffect(() => {
    let active = true

    function handleCartChanged() {
      if (active) {
        void refreshCart()
      }
    }

    window.addEventListener(
      CART_CHANGED_EVENT,
      handleCartChanged
    )

    window.addEventListener(
      'focus',
      handleCartChanged
    )

    // Schedule the initial refresh outside the
    // synchronous effect execution.

    const timer = window.setTimeout(
      handleCartChanged,
      0
    )

    return () => {
      active = false

      requestVersion.current += 1

      window.clearTimeout(timer)

      window.removeEventListener(
        CART_CHANGED_EVENT,
        handleCartChanged
      )

      window.removeEventListener(
        'focus',
        handleCartChanged
      )
    }
  }, [refreshCart, user])


  // Prevent a previous user's cart from appearing
  // after an account change.

  const currentCart =
    userId && cart?.ownerId === userId
      ? cart
      : null


  const value = {
    cart: currentCart,

    cartCount: currentCart?.item_count ?? 0,

    cartTotal: currentCart?.total ?? 0,

    loading,

    error,

    refreshCart,
  }


  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
