import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import { LoaderCircle } from 'lucide-react'

import { AuthProvider } from './context/AuthProvider.jsx'

import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'

import Login from './pages/Login'

// Lazy-loaded dashboard pages

const Dashboard = lazy(() => import('./pages/Dashboard'))

const Products = lazy(() => import('./pages/Products'))

const Categories = lazy(() => import('./pages/Categories'))

const Suppliers = lazy(() => import('./pages/Suppliers'))

const StockManagement = lazy(
  () => import('./pages/StockManagement')
)

const Orders = lazy(() => import('./pages/Orders'))

const Reports = lazy(() => import('./pages/Reports'))

const InventoryAssistant = lazy(
  () => import('./pages/InventoryAssistant')
)

const Settings = lazy(() => import('./pages/Settings'))

// Page loading indicator

function PageLoader() {

  return (

    <div
      role="status"
      className="flex min-h-80 items-center justify-center gap-3 text-sm text-slate-500"
    >

      <LoaderCircle
        size={22}
        className="animate-spin text-blue-600"
      />

      Loading page...

    </div>

  )

}

function App() {

  return (

    <BrowserRouter>

      <AuthProvider>

        <Suspense fallback={<PageLoader />}>

          <Routes>

            {/* Public route */}

            <Route
              path="/login"
              element={<Login />}
            />

            {/* Protected routes */}

            <Route element={<ProtectedRoute />}>

              <Route
                path="/"
                element={<DashboardLayout />}
              >

                <Route
                  index
                  element={<Dashboard />}
                />

                <Route
                  path="products"
                  element={<Products />}
                />

                <Route
                  path="categories"
                  element={<Categories />}
                />

                <Route
                  path="suppliers"
                  element={<Suppliers />}
                />

                <Route
                  path="stock"
                  element={<StockManagement />}
                />

                <Route
                  path="orders"
                  element={<Orders />}
                />

                <Route
                  path="reports"
                  element={<Reports />}
                />

                <Route
                  path="assistant"
                  element={<InventoryAssistant />}
                />

                <Route
                  path="settings"
                  element={<Settings />}
                />

              </Route>

            </Route>

            {/* Unknown routes */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </Suspense>

      </AuthProvider>

    </BrowserRouter>

  )

}

export default App
