import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

import {
  MemoryRouter,
  Routes,
  Route
} from 'react-router-dom'

import ProtectedRoute from '../components/ProtectedRoute.jsx'
import { useAuth } from '../context/useAuth.js'

vi.mock('../context/useAuth.js', () => ({
  useAuth: vi.fn()
}))

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={['/products']}>

      <Routes>

        <Route
          path="/login"
          element={<h1>Login Page</h1>}
        />

        <Route element={<ProtectedRoute />}>

          <Route
            path="/products"
            element={<h1>Products Page</h1>}
          />

        </Route>

      </Routes>

    </MemoryRouter>
  )
}

describe('StockFlow protected routes', () => {

  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('redirects unauthenticated users to login', async () => {

    useAuth.mockReturnValue({
      user: null,
      loading: false
    })

    renderProtectedRoute()

    expect(
      await screen.findByRole('heading', {
        name: 'Login Page'
      })
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Products Page')
    ).not.toBeInTheDocument()

  })

  it('allows authenticated administrators to access protected pages', () => {

    useAuth.mockReturnValue({
      user: {
        name: 'Test Administrator',
        role: 'admin'
      },
      loading: false
    })

    renderProtectedRoute()

    expect(
      screen.getByRole('heading', {
        name: 'Products Page'
      })
    ).toBeInTheDocument()

  })

  it('allows authenticated staff to access protected pages', () => {

    useAuth.mockReturnValue({
      user: {
        name: 'Test Staff',
        role: 'staff'
      },
      loading: false
    })

    renderProtectedRoute()

    expect(
      screen.getByRole('heading', {
        name: 'Products Page'
      })
    ).toBeInTheDocument()

  })

  it('displays a loading state while checking authentication', () => {

    useAuth.mockReturnValue({
      user: null,
      loading: true
    })

    renderProtectedRoute()

    expect(
      screen.getByText('Loading StockFlow...')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Products Page')
    ).not.toBeInTheDocument()

    expect(
      screen.queryByText('Login Page')
    ).not.toBeInTheDocument()

  })

})
