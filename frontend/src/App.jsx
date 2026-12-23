
import {
  Routes,
  Route,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  AppLayout,
  Sidebar,
  Header,
  MobileNav,
  Footer,
} from './components/layout'

import PlaceholderPage from './pages/PlaceholderPage'
import NotFoundPage from './pages/NotFoundPage'
import DashboardPage from './pages/DashboardPage'
import GeniePage from './pages/GeniePage'

// Authentication pages
import Login from './pages/Login'
import Register from './pages/Register'
import Evaluation from './pages/Evaluation'

// Route protection
import ProtectedRoute from './routes/ProtectedRoute'
import PublicRoute from './routes/PublicRoute'

// Authentication hook
import { useAuth } from './hooks/useAuth'

import { navigationGroups } from './utils/navigation'

const navigationItems = navigationGroups.flatMap(
  (group) => group.items
)

const pageDescriptions = {
  '/': 'Smarter Choices. Safer Meals.',

  '/genie':
    'Your intelligent AI-powered food ordering assistant.',

  '/explore':
    'Discover restaurants and personalized food choices.',

  '/safeplate':
    'Manage dietary preferences and allergen conflict checks.',

  '/cart':
    'Review your selected meals before placing an order.',

  '/orders':
    'Track and manage your food orders.',

  '/mcp':
    'Explore MCP tools and structured execution activity.',

  '/preferences':
    'Personalize your FoodPilot AI experience.',
}


// Authenticated application layout

function AuthenticatedLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  // Retrieve actual authenticated user
  const { user } = useAuth()

  const activePath =
    location.pathname
      .replace(/\/+$/, '')
      .toLowerCase() || '/'

  const activePage = navigationItems.find(
    (item) => item.path === activePath
  )

  const pageTitle =
    activePage?.label || 'Page Not Found'

  // Cart integration will be completed later
  const cartCount = 0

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
          pageTitle={pageTitle}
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

      {/* Render the active protected page */}
      <Outlet />

    </AppLayout>
  )
}


// Authenticated dashboard

function AuthenticatedDashboard() {
  const { user } = useAuth()

  return (
    <DashboardPage
      userName={user?.name || 'User'}
    />
  )
}


// Main application routing

function App() {
  return (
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

          {navigationItems.map((item) => (

            <Route
              key={item.path}
              path={item.path}
              element={
                item.path === '/' ? (
                  <AuthenticatedDashboard />
                ) : item.path === '/genie' ? (
                  <GeniePage />
                ) : (
                  <PlaceholderPage
                    title={item.label}
                    icon={item.icon}
                    description={
                      pageDescriptions[item.path]
                    }
                  />
                )
              }
            />

          ))}

          <Route
            path="*"
            element={<NotFoundPage />}
          />

        </Route>

      </Route>

    </Routes>
  )
}

export default App
