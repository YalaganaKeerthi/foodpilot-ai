
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Utensils,
  Sparkles,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const navigate = useNavigate()

  const {
    login,
    loading,
    error,
    clearError,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Handle login submission
  async function handleSubmit(event) {
    event.preventDefault()
    clearError()

    try {
      await login(email.trim(), password)

      navigate('/', { replace: true })
    } catch {
      // Authentication errors are handled by AuthContext
    }
  }

  // Convert backend validation errors into readable text
  const errorMessage = Array.isArray(error)
    ? error.map((item) => item.msg).join('. ')
    : typeof error === 'string'
      ? error
      : error
        ? 'Unable to sign in. Please try again.'
        : ''

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3">

            <div className="bg-orange-600 text-white p-3 rounded-2xl">
              <Utensils size={26} />
            </div>

            <h1 className="text-3xl font-bold text-orange-600">
              FoodPilot
            </h1>

          </div>

          <p className="text-gray-500 mt-3 text-sm">
            Your intelligent food ordering assistant
          </p>
        </div>

        {/* Login card */}
        <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 sm:p-8">

          <div className="text-center mb-7">
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome back!
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Sign in to continue your food journey
            </p>
          </div>

          {/* Error message */}
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-5 text-sm"
            >
              <AlertCircle
                size={18}
                className="shrink-0 mt-0.5"
              />

              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    clearError()
                  }}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearError()
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />
                  }
                </button>

              </div>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>

          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-gray-200" />

            <span className="text-sm text-gray-400">
              or
            </span>

            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Evaluation access */}
          <Link
            to="/evaluation"
            onClick={clearError}
            className="flex items-center justify-center gap-2 w-full border border-orange-300 text-orange-600 hover:bg-orange-50 font-medium py-3 rounded-xl transition-colors"
          >
            <Sparkles size={19} />
            Try Evaluation Mode
          </Link>

          {/* Registration link */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}

            <Link
              to="/register"
              onClick={clearError}
              className="text-orange-600 hover:text-orange-700 font-semibold"
            >
              Create account
            </Link>
          </p>

        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          AI-powered · Personalized · Safe food ordering
        </p>

      </div>
    </div>
  )
}
