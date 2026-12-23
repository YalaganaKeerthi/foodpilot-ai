
import {
  Navigate,
  Outlet,
} from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

export default function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth()

  // Redirect authenticated users to homepage
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  // Allow guests to access authentication pages
  return children ?? <Outlet />
}
