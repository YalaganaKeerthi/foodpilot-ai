
import { useState } from 'react'

import {
  UserRound,
  MapPin,
  Wallet,
  ShieldCheck,
  Leaf,
  Egg,
  Utensils,
  AlertTriangle,
  CheckCircle2,
  Save,
  RotateCcw,
  LoaderCircle,
  Plus,
  X,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'


const DIETS = [
  {
    value: 'veg',
    label: 'Vegetarian',
    description: 'Vegetarian food only',
    icon: Leaf,
  },
  {
    value: 'jain',
    label: 'Jain',
    description: 'Jain-friendly vegetarian food',
    icon: Leaf,
  },
  {
    value: 'eggetarian',
    label: 'Eggetarian',
    description: 'Vegetarian food and eggs',
    icon: Egg,
  },
  {
    value: 'nonveg',
    label: 'Non-Vegetarian',
    description: 'All supported food categories',
    icon: Utensils,
  },
]


const COMMON_ALLERGENS = [
  'peanut',
  'tree_nut',
  'dairy',
  'gluten',
  'egg',
  'soy',
  'sesame',
  'fish',
  'shellfish',
  'wheat',
]


const INPUT_STYLE = `
  w-full border border-app-border
  rounded-xl px-3 py-3 bg-white
  text-sm focus:outline-none
  focus:ring-2 focus:ring-emerald-500
  disabled:opacity-60
`


function createProfile(user) {
  return {
    city: user?.city || '',
    diet: user?.diet || 'veg',
    allergens: [...(user?.allergens || [])],
    budget: user?.budget ?? 500,
    address: user?.address || '',
    lat: user?.lat ?? '',
    lng: user?.lng ?? '',
  }
}


function normalizeAllergen(value) {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')

  const aliases = {
    peanuts: 'peanut',
    groundnut: 'peanut',
    groundnuts: 'peanut',
    eggs: 'egg',
    tree_nuts: 'tree_nut',
    milk: 'dairy',
    soya: 'soy',
  }

  return aliases[normalized] || normalized
}


function formatAllergen(value) {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, character =>
      character.toUpperCase()
    )
}


function PreferencesPage() {
  const { user, updateProfile } = useAuth()

  const [profile, setProfile] = useState(
    () => createProfile(user)
  )

  const [customAllergen, setCustomAllergen] =
    useState('')

  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')


  // Update individual profile fields.

  function updateField(field, value) {
    setProfile(previous => ({
      ...previous,
      [field]: value,
    }))

    setSuccess('')
    setError('')
  }


  // Select or remove an allergen.

  function toggleAllergen(allergen) {
    if (saving) return

    setProfile(previous => ({
      ...previous,

      allergens: previous.allergens.includes(allergen)
        ? previous.allergens.filter(
            item => item !== allergen
          )
        : [...previous.allergens, allergen],
    }))

    setSuccess('')
    setError('')
  }


  // Add custom allergens.

  function handleAddAllergen() {
    if (saving) return

    const allergen = normalizeAllergen(
      customAllergen
    )

    if (!allergen) return

    if (allergen.length > 100) {
      setError('Allergen name is too long.')
      return
    }

    if (profile.allergens.includes(allergen)) {
      setCustomAllergen('')
      return
    }

    setProfile(previous => ({
      ...previous,
      allergens: [...previous.allergens, allergen],
    }))

    setCustomAllergen('')
    setSuccess('')
    setError('')
  }


  // Reset unsaved changes.

  function handleReset() {
    if (saving) return

    setProfile(createProfile(user))
    setCustomAllergen('')
    setSuccess('')
    setError('')
  }


  // Validate and save preferences.

  async function handleSave(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    const city = profile.city.trim()
    const address = profile.address.trim()
    const budget = Number(profile.budget)

    if (!city || city.length > 100) {
      setError('Please enter a valid city.')
      return
    }

    if (
      !Number.isFinite(budget) ||
      budget <= 0 ||
      budget > 100000
    ) {
      setError(
        'Budget must be greater than ₹0 and at most ₹100,000.'
      )

      return
    }

    if (address.length > 500) {
      setError('Delivery address is too long.')
      return
    }

    if (!DIETS.some(diet => diet.value === profile.diet)) {
      setError('Please select a valid dietary preference.')
      return
    }

    const hasLat = String(profile.lat).trim() !== ''
    const hasLng = String(profile.lng).trim() !== ''

    if (hasLat !== hasLng) {
      setError(
        'Enter both latitude and longitude, or leave both empty.'
      )

      return
    }

    const lat = hasLat
      ? Number(profile.lat)
      : null

    const lng = hasLng
      ? Number(profile.lng)
      : null

    if (
      hasLat &&
      (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      )
    ) {
      setError('Please enter valid location coordinates.')
      return
    }

    const payload = {
      city,
      diet: profile.diet,

      allergens: [
        ...new Set(
          profile.allergens
            .map(normalizeAllergen)
            .filter(Boolean)
        ),
      ],

      budget,
      address,
      lat,
      lng,
    }

    setSaving(true)

    try {
      await updateProfile(payload)

      setProfile({
        ...payload,
        lat: payload.lat ?? '',
        lng: payload.lng ?? '',
      })

      setSuccess(
        'Your preferences have been saved successfully.'
      )

    } catch {
      setError(
        'Unable to save your preferences. Please try again.'
      )

    } finally {
      setSaving(false)
    }
  }


  const hasChanges =
    JSON.stringify(profile) !==
    JSON.stringify(createProfile(user))


  return (
    <div className="space-y-6 max-w-5xl">

      {/* Page Header */}

      <div>
        <h1 className="
          text-2xl sm:text-3xl
          font-heading font-bold text-app-text
        ">
          My Preferences
        </h1>

        <p className="text-sm text-app-muted mt-1">
          Personalize your FoodPilot AI experience.
        </p>
      </div>


      {/* Account Information */}

      <section className="
        bg-white border border-app-border
        rounded-2xl p-5
        flex items-center gap-4
      ">

        <div className="
          w-14 h-14 rounded-full bg-emerald-50
          flex items-center justify-center shrink-0
        ">
          <UserRound
            size={28}
            className="text-emerald-700"
          />
        </div>

        <div className="min-w-0">
          <h2 className="font-heading font-bold">
            {user?.name || 'User'}
          </h2>

          <p className="
            text-sm text-app-muted break-all
          ">
            {user?.email}
          </p>

          <p className="
            text-xs text-emerald-700 mt-1
          ">
            FoodPilot AI Account
          </p>
        </div>

      </section>


      {/* Success Message */}

      {success && (

        <div
          role="status"
          className="
            bg-emerald-50 border border-emerald-200
            rounded-xl p-4 text-sm text-emerald-800
            flex items-center gap-3
          "
        >
          <CheckCircle2 size={21} />
          {success}
        </div>

      )}


      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="
            bg-red-50 border border-red-200
            rounded-xl p-4 text-sm text-red-700
            flex items-start gap-3
          "
        >
          <AlertTriangle
            size={21}
            className="shrink-0"
          />

          {error}
        </div>

      )}


      <form
        onSubmit={handleSave}
        className="space-y-6"
      >

        {/* Dietary Preferences */}

        <section className="
          bg-white border border-app-border
          rounded-2xl p-5 space-y-4
        ">

          <h2 className="
            font-heading font-bold text-lg
            flex items-center gap-2
          ">
            <Leaf
              size={22}
              className="text-emerald-700"
            />

            Dietary Preference
          </h2>

          <p className="text-sm text-app-muted">
            Genie and SafePlate use this preference
            when recommending and validating food.
          </p>


          <div className="
            grid grid-cols-1 sm:grid-cols-2 gap-3
          ">

            {DIETS.map(diet => {

              const Icon = diet.icon

              const selected =
                profile.diet === diet.value

              return (

                <button
                  key={diet.value}
                  type="button"
                  disabled={saving}
                  aria-pressed={selected}
                  onClick={() =>
                    updateField('diet', diet.value)
                  }
                  className={`
                    border rounded-xl p-4 text-left
                    flex items-start gap-3
                    transition-colors
                    disabled:opacity-60
                    ${selected
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-app-border hover:bg-slate-50'}
                  `}
                >

                  <Icon
                    size={24}
                    className="text-emerald-700 shrink-0"
                  />

                  <div className="flex-1">

                    <p className="font-semibold text-sm">
                      {diet.label}
                    </p>

                    <p className="
                      text-xs text-app-muted mt-1
                    ">
                      {diet.description}
                    </p>

                  </div>

                  {selected && (
                    <CheckCircle2
                      size={20}
                      className="text-emerald-700"
                    />
                  )}

                </button>

              )
            })}

          </div>

        </section>


        {/* Allergen Preferences */}

        <section className="
          bg-white border border-app-border
          rounded-2xl p-5 space-y-4
        ">

          <h2 className="
            font-heading font-bold text-lg
            flex items-center gap-2
          ">
            <ShieldCheck
              size={22}
              className="text-emerald-700"
            />

            Allergens to Avoid
          </h2>

          <p className="text-sm text-app-muted">
            Select ingredients that should be excluded
            from your food recommendations.
          </p>


          <div className="
            grid grid-cols-2 sm:grid-cols-3
            lg:grid-cols-5 gap-3
          ">

            {COMMON_ALLERGENS.map(allergen => {

              const selected =
                profile.allergens.includes(allergen)

              return (

                <button
                  key={allergen}
                  type="button"
                  disabled={saving}
                  aria-pressed={selected}
                  onClick={() =>
                    toggleAllergen(allergen)
                  }
                  className={`
                    border rounded-xl p-3
                    text-sm font-medium
                    flex items-center justify-center
                    gap-2 disabled:opacity-60
                    ${selected
                      ? 'bg-amber-50 border-amber-500 text-amber-800'
                      : 'border-app-border hover:bg-slate-50'}
                  `}
                >

                  {selected && (
                    <CheckCircle2 size={16} />
                  )}

                  {formatAllergen(allergen)}

                </button>

              )
            })}

          </div>


          {/* Custom Allergen Input */}

          <div className="flex gap-2">

            <input
              type="text"
              value={customAllergen}
              maxLength={100}
              disabled={saving}
              onChange={event =>
                setCustomAllergen(event.target.value)
              }
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  handleAddAllergen()
                }
              }}
              placeholder="Add another allergen"
              aria-label="Custom allergen"
              className={`${INPUT_STYLE} min-w-0`}
            />

            <button
              type="button"
              disabled={
                saving || !customAllergen.trim()
              }
              onClick={handleAddAllergen}
              className="
                bg-emerald-700 text-white
                rounded-xl px-4 py-3
                text-sm font-semibold
                flex items-center gap-2
                disabled:opacity-50
              "
            >
              <Plus size={18} />
              Add
            </button>

          </div>


          {/* Selected Allergens */}

          <div className="
            bg-slate-50 rounded-xl p-4 space-y-3
          ">

            <p className="text-sm font-semibold">
              Selected Allergens
              {' '}({profile.allergens.length})
            </p>

            <div className="flex flex-wrap gap-2">

              {profile.allergens.length > 0 ? (

                profile.allergens.map(allergen => (

                  <button
                    key={allergen}
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      toggleAllergen(allergen)
                    }
                    aria-label={`Remove ${allergen}`}
                    className="
                      bg-amber-100 text-amber-800
                      rounded-full px-3 py-1.5
                      text-xs font-semibold
                      flex items-center gap-2
                    "
                  >
                    {formatAllergen(allergen)}
                    <X size={14} />
                  </button>

                ))

              ) : (

                <p className="text-sm text-app-muted">
                  No allergens specified.
                </p>

              )}

            </div>

          </div>


          <div className="
            bg-amber-50 border border-amber-100
            rounded-xl p-3 flex items-start gap-2
          ">
            <AlertTriangle
              size={19}
              className="text-amber-700 shrink-0"
            />

            <p className="text-xs text-amber-800">
              SafePlate checks declared allergen data.
              Undeclared ingredients and kitchen
              cross-contact cannot be verified.
              Custom allergens are only effective when
              matching ingredient data is available.
            </p>
          </div>

        </section>


        {/* Budget Preferences */}

        <section className="
          bg-white border border-app-border
          rounded-2xl p-5 space-y-4
        ">

          <h2 className="
            font-heading font-bold text-lg
            flex items-center gap-2
          ">
            <Wallet
              size={22}
              className="text-emerald-700"
            />

            Order Budget
          </h2>

          <p className="text-sm text-app-muted">
            Set the maximum amount allowed for an order.
          </p>


          <label className="block space-y-2">

            <span className="text-sm font-semibold">
              Maximum Budget (₹)
            </span>

            <input
              type="number"
              required
              min="0.01"
              max="100000"
              step="0.01"
              disabled={saving}
              value={profile.budget}
              onChange={event =>
                updateField('budget', event.target.value)
              }
              className={INPUT_STYLE}
            />

          </label>


          <div className="flex flex-wrap gap-2">

            {[200, 300, 500, 1000, 2000, 3000].map(
              amount => (

                <button
                  key={amount}
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    updateField('budget', amount)
                  }
                  className={`
                    border rounded-xl px-4 py-2
                    text-sm font-semibold
                    ${Number(profile.budget) === amount
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-700'
                      : 'border-app-border'}
                  `}
                >
                  ₹{amount}
                </button>

              )
            )}

          </div>


          <p className="text-xs text-app-muted">
            Orders exceeding ₹2,000 require an additional
            explicit confirmation, even when your saved
            budget allows them.
          </p>

        </section>


        {/* Delivery Preferences */}

        <section className="
          bg-white border border-app-border
          rounded-2xl p-5 space-y-4
        ">

          <h2 className="
            font-heading font-bold text-lg
            flex items-center gap-2
          ">
            <MapPin
              size={22}
              className="text-emerald-700"
            />

            Delivery Preferences
          </h2>


          <label className="block space-y-2">

            <span className="text-sm font-semibold">
              City
            </span>

            <input
              type="text"
              required
              maxLength={100}
              disabled={saving}
              value={profile.city}
              onChange={event => {
                setProfile(previous => ({
                  ...previous,
                  city: event.target.value,
                  lat: '',
                  lng: '',
                }))

                setSuccess('')
                setError('')
              }}
              placeholder="Enter your city"
              className={INPUT_STYLE}
            />

          </label>


          <label className="block space-y-2">

            <span className="text-sm font-semibold">
              Default Delivery Address
            </span>

            <textarea
              rows={4}
              maxLength={500}
              disabled={saving}
              value={profile.address}
              onChange={event => {
                setProfile(previous => ({
                  ...previous,
                  address: event.target.value,
                  lat: '',
                  lng: '',
                }))

                setSuccess('')
                setError('')
              }}
              placeholder="Enter your delivery address"
              className={INPUT_STYLE}
            />

          </label>


          {/* Optional Coordinates */}

          <details className="
            border border-app-border rounded-xl p-4
          ">

            <summary className="
              text-sm font-semibold cursor-pointer
            ">
              Advanced Location Settings
            </summary>

            <p className="
              text-xs text-app-muted mt-3 mb-4
            ">
              Optional coordinates for distance and
              delivery estimates. Leave both empty
              to use the backend location fallback.
            </p>

            <div className="
              grid grid-cols-1 sm:grid-cols-2 gap-4
            ">

              <label className="space-y-2">

                <span className="text-xs font-semibold">
                  Latitude
                </span>

                <input
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  disabled={saving}
                  value={profile.lat}
                  onChange={event =>
                    updateField('lat', event.target.value)
                  }
                  placeholder="Optional"
                  className={INPUT_STYLE}
                />

              </label>


              <label className="space-y-2">

                <span className="text-xs font-semibold">
                  Longitude
                </span>

                <input
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  disabled={saving}
                  value={profile.lng}
                  onChange={event =>
                    updateField('lng', event.target.value)
                  }
                  placeholder="Optional"
                  className={INPUT_STYLE}
                />

              </label>

            </div>

          </details>

          <p className="text-xs text-app-muted">
            Restaurant availability depends on cities
            included in the FoodPilot AI dataset.
          </p>

        </section>


        {/* Save and Reset */}

        <div className="
          bg-white border border-app-border
          rounded-2xl p-5
          flex flex-wrap items-center
          justify-between gap-4
        ">

          <div>

            <p className="text-sm font-semibold">
              {hasChanges
                ? 'You have unsaved changes'
                : 'Your preferences are up to date'}
            </p>

            <p className="text-xs text-app-muted mt-1">
              Saved changes apply to future food
              searches and checkout validation.
            </p>

          </div>


          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              disabled={saving || !hasChanges}
              onClick={handleReset}
              className="
                border border-app-border
                rounded-xl px-4 py-3
                text-sm font-semibold
                flex items-center gap-2
                disabled:opacity-50
              "
            >
              <RotateCcw size={17} />
              Reset
            </button>


            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="
                bg-emerald-700 text-white
                rounded-xl px-5 py-3
                text-sm font-semibold
                flex items-center gap-2
                hover:bg-emerald-800
                disabled:opacity-50
              "
            >

              {saving ? (

                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

              ) : (

                <Save size={18} />

              )}

              {saving
                ? 'Saving...'
                : 'Save Preferences'}

            </button>

          </div>

        </div>

      </form>

    </div>
  )
}


export default PreferencesPage
