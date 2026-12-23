
import { useState, useEffect, useCallback } from 'react'

import { useAuth } from './useAuth'
import { useCart } from './useCart'

import { getOrders } from '../services/orderService'
import { getRestaurants } from '../services/commerceService'
import { listMCPTools } from '../services/mcpService'


export function useDashboard() {
  const { user } = useAuth()

  const {
    cart,
    cartCount,
    cartTotal,
    loading: cartLoading,
    error: cartError,
    refreshCart,
  } = useCart()

  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshVersion, setRefreshVersion] = useState(0)


  useEffect(() => {
    let active = true

    async function loadStatistics() {
      const results = await Promise.allSettled([
        getOrders(),
        getRestaurants(),
        listMCPTools(),
      ])

      if (!active) return

      const [orderResult, restaurantResult, mcpResult] =
        results

      const orders =
        orderResult.status === 'fulfilled' &&
        Array.isArray(orderResult.value?.orders)
          ? orderResult.value.orders
          : null

      const restaurants =
        restaurantResult.status === 'fulfilled' &&
        Array.isArray(restaurantResult.value)
          ? restaurantResult.value
          : null

      const tools =
        mcpResult.status === 'fulfilled' &&
        Array.isArray(mcpResult.value)
          ? mcpResult.value
          : null

      setStatistics({
        totalOrders: orders?.length ?? null,

        activeOrders: orders
          ? orders.filter(
              order => order.status === 'PLACED'
            ).length
          : null,

        cancelledOrders: orders
          ? orders.filter(
              order => order.status === 'CANCELLED'
            ).length
          : null,

        restaurants: restaurants?.length ?? null,

        mcpTools: tools?.length ?? null,

        mcpConnected: tools !== null,
      })

      setLoading(false)
    }

    loadStatistics()

    return () => {
      active = false
    }
  }, [user, refreshVersion])


  const refreshDashboard = useCallback(() => {
    setLoading(true)

    setRefreshVersion(previous => previous + 1)

    void refreshCart()
  }, [refreshCart])


  return {
    user,
    cart,
    cartCount,
    cartTotal,
    cartLoading,
    cartError,
    statistics,
    loading,
    refreshDashboard,
  }
}
