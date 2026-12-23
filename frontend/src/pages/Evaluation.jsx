
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Utensils,
  Sparkles,
  ShieldCheck,
  ArrowRight,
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

export default function Evaluation() {
  const navigate = useNavigate()

  const {
    evaluationLogin,
    loading,
    error,
    clearError,
  } = useAuth()

  const [profile, setProfile] = useState({
    city: 'Bengaluru',
    diet: 'veg',
    allergens: [],
    budget: 500,
    address: 'Test Address, Koramangala, Bengaluru',
  })

  const [localError, setLocalError] = useState('')
  const [otherAllergens, setOtherAllergens] = useState('')

  // Update profile fields
  function updateField(field, value) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }))

    setLocalError('')
    clearError()
  }

  // Select or remove allergens
  function toggleAllergen(allergen) {
    setProfile((previous) => ({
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

  // Create evaluation account
  async function handleSubmit(event) {
    event.preventDefault()

    if (loading) return

    setLocalError('')
    clearError()

    if (!profile.city.trim()) {
      setLocalError('Please enter your city.')
      return
    }

    const budget = Number(profile.budget)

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
      city: profile.city.trim(),
      diet: profile.diet,
      allergens: [
        ...new Set([
          ...profile.allergens,
          ...customAllergens,
        ]),
      ],
      budget,
      address: profile.address.trim(),
      lat: null,
      lng: null,
    }

    try {
      await evaluationLogin(payload)

      navigate('/', { replace: true })
    } catch {
      // Authentication errors are handled by AuthContext
    }
  }

  // Format backend error messages
  const backendError = Array.isArray(error)
    ? error.map((item) => item.msg).join('. ')
    : typeof error === 'string'
      ? error
      : error
        ? 'Unable to start evaluation. Please try again.'
        : ''

  const errorMessage = localError || backendError

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-xl">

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

        {/* Evaluation card */}
        <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 sm:p-8">

          {/* Header */}
          <div className="text-center mb-7">

            <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles size={30} />
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Explore FoodPilot
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Experience AI-powered food ordering without
              signing up.
            </p>

            <span className="inline-block mt-3 bg-orange-100 text-orange-700 text-xs font-medium px-3 py-1 rounded-full">
              Evaluation Mode
            </span>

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

          <form onSubmit={handleSubmit}>

            <fieldset
              disabled={loading}
              className="space-y-5 disabled:opacity-70"
            >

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
                    value={profile.city}
                    onChange={(event) =>
                      updateField('city', event.target.value)
                    }
                    maxLength={100}
                    placeholder="Enter your city"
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
                    value={profile.budget}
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
                        profile.diet === option.value
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="diet"
                        value={option.value}
                        checked={profile.diet === option.value}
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
                  Select any allergens that should be avoided.
                </p>

                <div className="flex flex-wrap gap-2">

                  {ALLERGEN_OPTIONS.map((allergen) => {
                    const selected =
                      profile.allergens.includes(allergen)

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
                  Allergen filtering depends on available
                  ingredient data and cannot guarantee
                  allergy-free food.
                </p>

              </div>

              {/* Delivery address */}
              <div>

                <label
                  htmlFor="address"
                  className={labelClass}
                >
                  Delivery address
                </label>

                <textarea
                  id="address"
                  value={profile.address}
                  onChange={(event) =>
                    updateField('address', event.target.value)
                  }
                  placeholder="Enter a test delivery address"
                  rows={3}
                  className={`${inputClass} resize-y`}
                />

              </div>

              {/* Evaluation information */}
              <div className="flex items-start gap-3 bg-gray-50 border border-gray-200 rounded-xl p-4">

                <ShieldCheck
                  size={23}
                  className="text-green-600 shrink-0"
                />

                <div>

                  <h3 className="text-sm font-semibold text-gray-800">
                    Dedicated evaluation account
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Explore personalized food recommendations,
                    cart management and order workflows without
                    regular account registration.
                  </p>

                </div>

              </div>

              {/* Start evaluation */}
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

                    Preparing your account...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />

                    Start Evaluation

                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </fieldset>

          </form>

          {/* Login navigation */}
          <p className="text-center text-sm text-gray-500 mt-6">

            <Link
              to="/login"
              onClick={clearError}
              className="text-orange-600 hover:text-orange-700 font-semibold"
            >
              Back to sign in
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
