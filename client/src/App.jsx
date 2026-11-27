
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import { AuthProvider } from './context/AuthProvider.jsx'

import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Suppliers from './pages/Suppliers'
import StockManagement from './pages/StockManagement'
import Orders from './pages/Orders'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

function App() {

  return (

    <BrowserRouter>

      <AuthProvider>

        <Routes>

          {/* Public route */}

          <Route path="/login" element={<Login />} />

          {/* Protected routes */}

          <Route element={<ProtectedRoute />}>

            <Route path="/" element={<DashboardLayout />}>

              <Route index element={<Dashboard />} />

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

      </AuthProvider>

    </BrowserRouter>

  )
}

export default App
