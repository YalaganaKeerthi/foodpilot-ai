
import { lazy, Suspense } from 'react'

import {
  Routes,
  Route,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { LoaderCircle } from 'lucide-react'

import {
  AppLayout,
  Sidebar,
  Header,
  MobileNav,
  Footer,
} from './components/layout'

import ProtectedRoute from './routes/ProtectedRoute'
import PublicRoute from './routes/PublicRoute'

import { useAuth } from './hooks/useAuth'
import { useCart } from './hooks/useCart'
import { useSettings } from './hooks/useSettings'

import { navigationGroups } from './utils/navigation'


// Lazy-loaded application pages.

const DashboardPage = lazy(
  () => import('./pages/DashboardPage')
)

const GeniePage = lazy(
  () => import('./pages/GeniePage')
)

const ExplorePage = lazy(
  () => import('./pages/ExplorePage')
)

const SafePlatePage = lazy(
  () => import('./pages/SafePlatePage')
)

const CartPage = lazy(
  () => import('./pages/CartPage')
)

const OrdersPage = lazy(
  () => import('./pages/OrdersPage')
)

const PreferencesPage = lazy(
  () => import('./pages/PreferencesPage')
)

const SettingsPage = lazy(
  () => import('./pages/SettingsPage')
)

const MCPDashboardPage = lazy(
  () => import('./pages/MCPDashboardPage')
)

const Login = lazy(
  () => import('./pages/Login')
)

const Register = lazy(
  () => import('./pages/Register')
)

const Evaluation = lazy(
  () => import('./pages/Evaluation')
)

const NotFoundPage = lazy(
  () => import('./pages/NotFoundPage')
)


const navigationItems = navigationGroups.flatMap(
  group => group.items
)


// Loading fallback for lazy-loaded pages.

function PageLoading() {
  return (
    <div
      role="status"
      className="
        min-h-[300px]
        flex flex-col items-center
        justify-center gap-3
      "
    >
      <LoaderCircle
        size={32}
        className="
          animate-spin text-emerald-700
        "
      />

      <p className="text-sm text-app-muted">
        Loading FoodPilot AI...
      </p>
    </div>
  )
}


// Shared authenticated layout.

function AuthenticatedLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const { user } = useAuth()
  const { cartCount } = useCart()
  const { t } = useSettings()

  const activePath =
    location.pathname
      .replace(/\/+$/, '')
      .toLowerCase() || '/'

  const activePage = navigationItems.find(
    item => item.path === activePath
  )

  const pageTitle =
    activePage?.label || (activePath === '/mcp' ? 'MCP Console' : 'Page Not Found')


  return (
    <AppLayout

      sidebar={
        <Sidebar
          activePath={activePath}
          onNavigate={navigate}
        />
      }

      header={
        <Header
          pageTitle={t(pageTitle)}
          city={user?.city || ''}
          userName={user?.name || 'User'}
          cartCount={cartCount}
          onNavigate={navigate}
        />
      }

      mobileNav={
        <MobileNav
          activePath={activePath}
          onNavigate={navigate}
          cartCount={cartCount}
        />
      }

      footer={
        <Footer onNavigate={navigate} />
      }

    >

      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>

    </AppLayout>
  )
}


// Dashboard receives authenticated user information.

function AuthenticatedDashboard() {
  const { user } = useAuth()

  return (
    <DashboardPage
      userName={user?.name || 'User'}
    />
  )
}


// Main application routing.

function App() {
  return (
    <Suspense fallback={<PageLoading />}>

      <Routes>

        {/* Public authentication routes */}

        <Route element={<PublicRoute />}>

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/evaluation"
            element={<Evaluation />}
          />

        </Route>


        {/* Protected application routes */}

        <Route element={<ProtectedRoute />}>

          <Route element={<AuthenticatedLayout />}>

            <Route
              index
              element={<AuthenticatedDashboard />}
            />

            <Route
              path="/genie"
              element={<GeniePage />}
            />

            <Route
              path="/explore"
              element={<ExplorePage />}
            />

            <Route
              path="/safeplate"
              element={<SafePlatePage />}
            />

            <Route
              path="/cart"
              element={<CartPage />}
            />

            <Route
              path="/orders"
              element={<OrdersPage />}
            />

            <Route
              path="/preferences"
              element={<PreferencesPage />}
            />

            <Route
              path="/settings"
              element={<SettingsPage />}
            />

            <Route
              path="/mcp"
              element={<MCPDashboardPage />}
            />

          </Route>

        </Route>


        {/* Unknown routes */}

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Routes>

    </Suspense>
  )
}


export default App
