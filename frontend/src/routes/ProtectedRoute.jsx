
import {
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom'

import { LoaderCircle } from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children }) {
  const location = useLocation()

  const {
    isAuthenticated,
    loading,
  } = useAuth()

  // Wait until authentication is verified
  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4">

        <div
          role="status"
          className="text-center"
        >

          <LoaderCircle
            size={42}
            className="animate-spin text-orange-600 mx-auto mb-4"
          />

          <h2 className="text-lg font-semibold text-gray-900">
            Loading FoodPilot
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Please wait while we verify your session.
          </p>

        </div>

      </div>
    )
  }

  // Redirect unauthenticated users
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  // Allow authenticated users
  return children ?? <Outlet />
}
