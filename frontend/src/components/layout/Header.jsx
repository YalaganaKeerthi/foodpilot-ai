
import { useState } from 'react'

import {
  MapPin,
  Bell,
  ShoppingCart,
  ChevronDown,
  UserRound,
  Settings,
  ShieldCheck,
  LogOut,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

function Header({
  pageTitle = 'Dashboard',
  city = 'Bengaluru',
  userName = 'Evaluation User',
  cartCount = 0,
  onNavigate,
}) {
  const [openMenu, setOpenMenu] = useState(null)

  const { logout } = useAuth()

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase()

  function toggleMenu(menu) {
    setOpenMenu((current) =>
      current === menu ? null : menu
    )
  }

  function navigateTo(path) {
    setOpenMenu(null)
    onNavigate?.(path)
  }

  // Handle user logout
  function handleLogout() {
    setOpenMenu(null)
    logout()
  }

  return (
    <header className="
      min-h-20 px-4 sm:px-6
      flex items-center justify-between gap-3
      bg-white border-b border-app-border
    ">

      {/* Page Information */}

      <div className="min-w-0">

        <h2 className="
          font-heading text-lg sm:text-xl
          font-bold text-app-text truncate
        ">
          {pageTitle}
        </h2>

        <p className="
          hidden sm:block text-xs
          text-app-muted mt-1
        ">
          Your intelligent food companion
        </p>

      </div>

      {/* Header Actions */}

      <div className="flex items-center gap-2 sm:gap-4">

        {/* Delivery Location */}

        <button
          type="button"
          onClick={() => navigateTo('/preferences')}
          className="
            hidden lg:flex items-center gap-2
            px-3 py-2 rounded-xl
            hover:bg-slate-50 transition-colors
            cursor-pointer
          "
        >

          <MapPin
            size={21}
            className="text-brand-700"
          />

          <div className="text-left">

            <p className="text-xs text-app-muted">
              Deliver to
            </p>

            <p className="text-sm font-semibold">
              {city}
            </p>

          </div>

          <ChevronDown
            size={15}
            className="text-app-muted"
          />

        </button>

        <div className="
          hidden lg:block h-9
          border-l border-app-border
        " />

        {/* Notifications */}

        <div className="relative">

          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={openMenu === 'notifications'}
            onClick={() => toggleMenu('notifications')}
            className="
              w-10 h-10 rounded-xl
              flex items-center justify-center
              text-app-muted hover:bg-slate-100
              transition-colors cursor-pointer
            "
          >
            <Bell size={21} />
          </button>

          {openMenu === 'notifications' && (

            <div className="
              absolute right-0 top-14 z-50
              w-64 sm:w-80 bg-white
              border border-app-border
              rounded-2xl shadow-xl p-4
            ">

              <h3 className="font-heading font-bold">
                Notifications
              </h3>

              <div className="
                py-8 text-center text-app-muted
              ">

                <Bell
                  size={30}
                  className="mx-auto mb-3"
                />

                <p className="text-sm font-medium">
                  No new notifications
                </p>

                <p className="text-xs mt-2">
                  Order and account updates will
                  appear here.
                </p>

              </div>

            </div>

          )}

        </div>

        {/* Shopping Cart */}

        <button
          type="button"
          aria-label={`Shopping cart, ${cartCount} items`}
          onClick={() => navigateTo('/cart')}
          className="
            relative w-10 h-10 rounded-xl
            flex items-center justify-center
            bg-brand-100 text-brand-700
            hover:bg-emerald-200
            transition-colors cursor-pointer
          "
        >

          <ShoppingCart size={21} />

          {cartCount > 0 && (

            <span className="
              absolute -top-1 -right-1
              min-w-5 h-5 px-1
              rounded-full bg-brand-700
              text-white text-[10px] font-bold
              flex items-center justify-center
            ">
              {cartCount}
            </span>

          )}

        </button>

        {/* User Profile */}

        <div className="relative">

          <button
            type="button"
            aria-label="User profile"
            aria-expanded={openMenu === 'profile'}
            onClick={() => toggleMenu('profile')}
            className="
              flex items-center gap-2
              rounded-xl p-1
              hover:bg-slate-50 cursor-pointer
            "
          >

            <div className="
              w-10 h-10 rounded-full
              bg-brand-700 text-white
              flex items-center justify-center
              text-sm font-bold
            ">
              {initials}
            </div>

            <div className="hidden xl:block text-left">

              <p className="text-sm font-semibold">
                {userName}
              </p>

              <p className="text-xs text-app-muted">
                FoodPilot User
              </p>

            </div>

            <ChevronDown
              size={15}
              className="hidden sm:block text-app-muted"
            />

          </button>

          {openMenu === 'profile' && (

            <div className="
              absolute right-0 top-14 z-50
              w-64 rounded-2xl bg-white
              border border-app-border
              shadow-xl p-2
            ">

              {/* Account Information */}

              <div className="px-3 py-3">

                <p className="font-semibold">
                  {userName}
                </p>

                <p className="text-xs text-app-muted">
                  FoodPilot AI Account
                </p>

              </div>

              <div className="
                border-t border-app-border my-2
              " />

              {/* Profile Menu Items */}

              {[
                {
                  label: 'My Profile',
                  icon: UserRound,
                  path: '/preferences',
                },
                {
                  label: 'Dietary Preferences',
                  icon: ShieldCheck,
                  path: '/safeplate',
                },
                {
                  label: 'Settings',
                  icon: Settings,
                  path: '/preferences',
                },
              ].map((item) => {

                const Icon = item.icon

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => navigateTo(item.path)}
                    className="
                      w-full flex items-center gap-3
                      px-3 py-3 rounded-xl
                      text-sm text-left text-app-text
                      hover:bg-slate-100 cursor-pointer
                    "
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                )
              })}

              {/* Logout Separator */}

              <div className="
                border-t border-app-border my-2
              " />

              {/* Logout Button */}

              <button
                type="button"
                onClick={handleLogout}
                className="
                  w-full flex items-center gap-3
                  px-3 py-3 rounded-xl
                  text-sm text-left font-medium
                  text-red-600 hover:bg-red-50
                  transition-colors cursor-pointer
                "
              >

                <LogOut size={18} />

                Logout

              </button>

            </div>

          )}

        </div>

      </div>

    </header>
  )
}

export default Header
