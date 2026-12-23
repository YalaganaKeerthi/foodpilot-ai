
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Utensils,
  User,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  Check,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

const DIET_OPTIONS = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'jain', label: 'Jain' },
  { value: 'eggetarian', label: 'Eggetarian' },
  { value: 'nonveg', label: 'Non-Vegetarian' },
]

const ALLERGEN_OPTIONS = [
  'peanut',
  'milk',
  'egg',
  'wheat',
  'soy',
  'tree nuts',
  'fish',
  'shellfish',
]

const inputClass =
  'w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100'

const labelClass =
  'block text-sm font-medium text-gray-700 mb-2'

export default function Register() {
  const navigate = useNavigate()

  const {
    register,
    loading,
    error,
    clearError,
  } = useAuth()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    city: 'Bengaluru',
    diet: 'veg',
    allergens: [],
    budget: 500,
    address: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [localError, setLocalError] = useState('')
  const [otherAllergens, setOtherAllergens] = useState('')

  // Update form fields
  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))

    setLocalError('')
    clearError()
  }

  // Select or remove an allergen
  function toggleAllergen(allergen) {
    setForm((previous) => ({
      ...previous,
      allergens: previous.allergens.includes(allergen)
        ? previous.allergens.filter(
            (item) => item !== allergen
          )
        : [...previous.allergens, allergen],
    }))

    setLocalError('')
    clearError()
  }

  // Submit registration
  async function handleSubmit(event) {
    event.preventDefault()

    setLocalError('')
    clearError()

    if (loading) return

    if (!form.name.trim() || !form.city.trim()) {
      setLocalError('Name and city are required.')
      return
    }

    if (form.password.length < 8) {
      setLocalError(
        'Password must contain at least 8 characters.'
      )
      return
    }

    if (form.password !== form.confirmPassword) {
      setLocalError('Passwords do not match.')
      return
    }

    const budget = Number(form.budget)

    if (
      !Number.isFinite(budget) ||
      budget <= 0 ||
      budget > 100000
    ) {
      setLocalError('Please enter a valid budget.')
      return
    }

    const customAllergens = otherAllergens
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      city: form.city.trim(),
      diet: form.diet,
      allergens: [
        ...new Set([
          ...form.allergens,
          ...customAllergens,
        ]),
      ],
      budget,
      address: form.address.trim(),
      lat: null,
      lng: null,
    }

    try {
      await register(payload)

      navigate('/', { replace: true })
    } catch {
      // Backend errors are handled by AuthContext
    }
  }

  const backendError = Array.isArray(error)
    ? error.map((item) => item.msg).join('. ')
    : typeof error === 'string'
      ? error
      : error
        ? 'Registration failed. Please try again.'
        : ''

  const errorMessage = localError || backendError

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-2xl">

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

          <p className="text-gray-500 text-sm mt-3">
            Your intelligent food ordering assistant
          </p>
        </div>

        {/* Registration card */}
        <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 sm:p-8">

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Create your account
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Your personalized food journey starts here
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

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            <fieldset
              disabled={loading}
              className="space-y-6 disabled:opacity-70"
            >

              {/* Account details */}
              <section className="space-y-4">

                <div className="flex items-center gap-2">
                  <User
                    size={20}
                    className="text-orange-600"
                  />

                  <h3 className="font-semibold text-gray-900">
                    Account details
                  </h3>
                </div>

                {/* Full name */}
                <div>
                  <label
                    htmlFor="name"
                    className={labelClass}
                  >
                    Full name
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateField('name', event.target.value)
                    }
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={100}
                    required
                    className={inputClass}
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className={labelClass}
                  >
                    Email address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateField('email', event.target.value)
                    }
                    placeholder="Enter your email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    className={inputClass}
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className={labelClass}
                  >
                    Password
                  </label>

                  <div className="relative">

                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(event) =>
                        updateField(
                          'password',
                          event.target.value
                        )
                      }
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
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

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className={labelClass}
                  >
                    Confirm password
                  </label>

                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(event) =>
                      updateField(
                        'confirmPassword',
                        event.target.value
                      )
                    }
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    maxLength={128}
                    required
                    className={inputClass}
                  />
                </div>

              </section>

              <hr className="border-gray-200" />

              {/* Food preferences */}
              <section className="space-y-5">

                <div className="flex items-center gap-2">
                  <Utensils
                    size={20}
                    className="text-orange-600"
                  />

                  <h3 className="font-semibold text-gray-900">
                    Food preferences
                  </h3>
                </div>

                {/* City and budget */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <div>
                    <label
                      htmlFor="city"
                      className={labelClass}
                    >
                      City
                    </label>

                    <input
                      id="city"
                      type="text"
                      value={form.city}
                      onChange={(event) =>
                        updateField('city', event.target.value)
                      }
                      placeholder="Enter your city"
                      maxLength={100}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="budget"
                      className={labelClass}
                    >
                      Budget (₹)
                    </label>

                    <input
                      id="budget"
                      type="number"
                      value={form.budget}
                      onChange={(event) =>
                        updateField('budget', event.target.value)
                      }
                      min={1}
                      max={100000}
                      required
                      className={inputClass}
                    />
                  </div>

                </div>

                {/* Dietary preferences */}
                <fieldset>
                  <legend className={labelClass}>
                    Dietary preference
                  </legend>

                  <div className="grid grid-cols-2 gap-3">

                    {DIET_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center gap-2 border rounded-xl p-3 text-sm cursor-pointer transition-colors ${
                          form.diet === option.value
                            ? 'border-orange-500 bg-orange-50 text-orange-700'
                            : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="diet"
                          value={option.value}
                          checked={form.diet === option.value}
                          onChange={() =>
                            updateField('diet', option.value)
                          }
                          className="accent-orange-600"
                        />

                        {option.label}
                      </label>
                    ))}

                  </div>
                </fieldset>

                {/* Allergens */}
                <div>
                  <p className={labelClass}>
                    Food allergies
                  </p>

                  <p className="text-xs text-gray-500 mb-3">
                    Select all allergens that you need to avoid.
                    Leave unselected only if none apply.
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {ALLERGEN_OPTIONS.map((allergen) => {
                      const selected =
                        form.allergens.includes(allergen)

                      return (
                        <button
                          key={allergen}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            toggleAllergen(allergen)
                          }
                          className={`flex items-center gap-1 px-3 py-2 border rounded-full text-sm capitalize transition-colors ${
                            selected
                              ? 'bg-orange-50 border-orange-500 text-orange-700'
                              : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {selected && <Check size={14} />}

                          {allergen}
                        </button>
                      )
                    })}

                  </div>

                  <label
                    htmlFor="otherAllergens"
                    className="block text-sm text-gray-700 mt-4 mb-2"
                  >
                    Other allergens (optional)
                  </label>

                  <input
                    id="otherAllergens"
                    type="text"
                    value={otherAllergens}
                    onChange={(event) => {
                      setOtherAllergens(event.target.value)
                      setLocalError('')
                      clearError()
                    }}
                    placeholder="Separate allergens with commas"
                    className={inputClass}
                  />

                  <p className="text-xs text-gray-500 mt-2">
                    Recommendations depend on available ingredient
                    data. Always verify serious allergies with the
                    restaurant.
                  </p>
                </div>

                {/* Delivery address */}
                <div>
                  <label
                    htmlFor="address"
                    className={labelClass}
                  >
                    Delivery address (optional)
                  </label>

                  <textarea
                    id="address"
                    value={form.address}
                    onChange={(event) =>
                      updateField('address', event.target.value)
                    }
                    placeholder="Enter your delivery address"
                    autoComplete="street-address"
                    rows={3}
                    className={`${inputClass} resize-y`}
                  />
                </div>

              </section>

              {/* Registration button */}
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
                    Creating account...
                  </>
                ) : (
                  'Create account'
                )}
              </button>

            </fieldset>

          </form>

          {/* Login link */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}

            <Link
              to="/login"
              onClick={clearError}
              className="text-orange-600 hover:text-orange-700 font-semibold"
            >
              Sign in
            </Link>
          </p>

        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          AI-powered · Personalized · Safe food ordering
        </p>

      </div>
    </div>
  )
}
