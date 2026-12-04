import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from 'vitest'

import {
  render,
  screen,
  waitFor,
  act
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import { AuthProvider } from '../context/AuthProvider.jsx'
import { useAuth } from '../context/useAuth.js'

import {
  login as loginRequest,
  getMe
} from '../services/authService.js'

// Mock backend authentication requests

vi.mock('../services/authService.js', () => ({
  login: vi.fn(),
  getMe: vi.fn()
}))

const adminUser = {
  _id: 'test-admin-id',
  name: 'Test Administrator',
  email: 'admin@example.test',
  role: 'admin'
}

const staffUser = {
  _id: 'test-staff-id',
  name: 'Test Staff',
  email: 'staff@example.test',
  role: 'staff'
}

// Test component for accessing authentication context

function AuthTestComponent() {

  const {
    user,
    loading,
    login,
    logout,
    isAdmin
  } = useAuth()

  async function handleLogin() {
    try {
      await login({
        email: 'admin@example.test',
        password: 'test-password'
      })
    } catch {
      // Failed login is checked through authentication state.
    }
  }

  return (
    <div>

      <p data-testid="loading">
        {loading ? 'Loading' : 'Ready'}
      </p>

      <p data-testid="user">
        {user ? user.name : 'Not authenticated'}
      </p>

      <p data-testid="role">
        {isAdmin ? 'Administrator' : 'Not administrator'}
      </p>

      <button onClick={handleLogin}>
        Sign In
      </button>

      <button onClick={logout}>
        Sign Out
      </button>

    </div>
  )
}

function renderAuth() {
  return render(
    <AuthProvider>
      <AuthTestComponent />
    </AuthProvider>
  )
}

describe('StockFlow authentication', () => {

  beforeEach(() => {
    sessionStorage.clear()
    vi.resetAllMocks()
  })

  // TEST 1

  it('starts unauthenticated without a stored token', async () => {

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('loading'))
        .toHaveTextContent('Ready')
    })

    expect(screen.getByTestId('user'))
      .toHaveTextContent('Not authenticated')

    expect(getMe).not.toHaveBeenCalled()

  })

  // TEST 2

  it('successfully logs in an administrator', async () => {

    loginRequest.mockResolvedValue({
      token: 'test-admin-token',
      user: adminUser
    })

    const user = userEvent.setup()

    renderAuth()

    await user.click(
      screen.getByRole('button', { name: 'Sign In' })
    )

    await waitFor(() => {
      expect(screen.getByTestId('user'))
        .toHaveTextContent('Test Administrator')
    })

    expect(screen.getByTestId('role'))
      .toHaveTextContent('Administrator')

    expect(sessionStorage.getItem('stockflow_token'))
      .toBe('test-admin-token')

  })

  // TEST 3

  it('remains unauthenticated when login fails', async () => {

    loginRequest.mockRejectedValue(
      new Error('Invalid credentials')
    )

    const user = userEvent.setup()

    renderAuth()

    await user.click(
      screen.getByRole('button', { name: 'Sign In' })
    )

    expect(loginRequest).toHaveBeenCalled()

    expect(screen.getByTestId('user'))
      .toHaveTextContent('Not authenticated')

    expect(sessionStorage.getItem('stockflow_token'))
      .toBeNull()

  })

  // TEST 4

  it('restores an existing authenticated session', async () => {

    sessionStorage.setItem(
      'stockflow_token',
      'existing-test-token'
    )

    getMe.mockResolvedValue(adminUser)

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('user'))
        .toHaveTextContent('Test Administrator')
    })

    expect(getMe).toHaveBeenCalled()

  })

  // TEST 5

  it('removes an invalid stored session', async () => {

    sessionStorage.setItem(
      'stockflow_token',
      'invalid-test-token'
    )

    getMe.mockRejectedValue(
      new Error('Unauthorized')
    )

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('loading'))
        .toHaveTextContent('Ready')
    })

    expect(screen.getByTestId('user'))
      .toHaveTextContent('Not authenticated')

    expect(sessionStorage.getItem('stockflow_token'))
      .toBeNull()

  })

  // TEST 6

  it('does not grant administrator privileges to staff', async () => {

    sessionStorage.setItem(
      'stockflow_token',
      'test-staff-token'
    )

    getMe.mockResolvedValue(staffUser)

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('user'))
        .toHaveTextContent('Test Staff')
    })

    expect(screen.getByTestId('role'))
      .toHaveTextContent('Not administrator')

  })

  // TEST 7

  it('clears authentication when the user logs out', async () => {

    sessionStorage.setItem(
      'stockflow_token',
      'existing-test-token'
    )

    getMe.mockResolvedValue(adminUser)

    const user = userEvent.setup()

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('user'))
        .toHaveTextContent('Test Administrator')
    })

    await user.click(
      screen.getByRole('button', { name: 'Sign Out' })
    )

    expect(screen.getByTestId('user'))
      .toHaveTextContent('Not authenticated')

    expect(sessionStorage.getItem('stockflow_token'))
      .toBeNull()

  })

  // TEST 8

  it('clears user state after an unauthorized event', async () => {

    sessionStorage.setItem(
      'stockflow_token',
      'existing-test-token'
    )

    getMe.mockResolvedValue(adminUser)

    renderAuth()

    await waitFor(() => {
      expect(screen.getByTestId('user'))
        .toHaveTextContent('Test Administrator')
    })

    act(() => {
      window.dispatchEvent(
        new Event('stockflow:unauthorized')
      )
    })

    expect(screen.getByTestId('user'))
      .toHaveTextContent('Not authenticated')

  })

})
