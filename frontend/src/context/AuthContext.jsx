
import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react'

import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateUserProfile,
  createEvaluationUser,
  logoutUser,
  hasToken,
} from '../services/authService'

// Create authentication context
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Validate existing session on page refresh
  useEffect(() => {
    let active = true

    async function initializeAuth() {
      try {
        if (hasToken()) {
          const currentUser = await getCurrentUser()

          if (active) {
            setUser(currentUser)
          }
        }
      } catch (err) {
        if (active) {
          if (err.response?.status === 401) {
            logoutUser()
          }

          setUser(null)
          setError('Unable to restore authentication session')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    return () => {
      active = false
    }
  }, [])

  // Common authentication handler
  const authenticate = useCallback(async (request) => {
    setLoading(true)
    setError(null)

    try {
      await request()

      const currentUser = await getCurrentUser()

      setUser(currentUser)

      return currentUser
    } catch (err) {
      logoutUser()
      setUser(null)

      setError(
        err.response?.data?.detail ||
        err.message ||
        'Authentication failed'
      )

      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Login
  const login = useCallback(
    (email, password) => {
      return authenticate(() => loginUser(email, password))
    },
    [authenticate]
  )

  // Register
  const register = useCallback(
    (data) => {
      return authenticate(() => registerUser(data))
    },
    [authenticate]
  )

  // Evaluation user access
  const evaluationLogin = useCallback(
    (profile) => {
      return authenticate(() => createEvaluationUser(profile))
    },
    [authenticate]
  )

  // Update authenticated user profile
  const updateProfile = useCallback(async (profile) => {
    setLoading(true)
    setError(null)

    try {
      await updateUserProfile(profile)

      const updatedUser = await getCurrentUser()

      setUser(updatedUser)

      return updatedUser
    } catch (err) {
      if (err.response?.status === 401) {
        logoutUser()
        setUser(null)
      }

      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to update profile'
      )

      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Logout
  // Logout
const logout = useCallback(() => {
  // Clear stored Genie conversations
  try {
    Object.keys(sessionStorage)
      .filter(key =>
        key.startsWith('foodpilot_chat_')
      )
      .forEach(key =>
        sessionStorage.removeItem(key)
      )
  } catch {
    // Continue logout if storage is unavailable
  }

  logoutUser()
  setUser(null)
  setError(null)
  setLoading(false)
}, [])

  // Clear authentication errors
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Global authentication context values
  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: Boolean(user),
      login,
      register,
      evaluationLogin,
      updateProfile,
      logout,
      clearError,
    }),
    [
      user,
      loading,
      error,
      login,
      register,
      evaluationLogin,
      updateProfile,
      logout,
      clearError,
    ]
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
