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

import {
  MemoryRouter,
  Routes,
  Route
} from 'react-router-dom'

import Login from '../pages/Login.jsx'
import { useAuth } from '../context/useAuth.js'

vi.mock('../context/useAuth.js', () => ({
  useAuth: vi.fn()
}))

const loginMock = vi.fn()

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>

      <Routes>

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/"
          element={<h1>Dashboard Page</h1>}
        />

      </Routes>

    </MemoryRouter>
  )
}

async function fillLoginForm(user) {

  await user.type(
    screen.getByPlaceholderText('Enter your email'),
    'admin@example.test'
  )

  await user.type(
    screen.getByPlaceholderText('Enter your password'),
    'StockFlowTest123!'
  )

}

describe('StockFlow login component', () => {

  beforeEach(() => {

    vi.resetAllMocks()

    useAuth.mockReturnValue({
      user: null,
      loading: false,
      login: loginMock
    })

  })

  // TEST 1: Login form rendering

  it('renders the login form correctly', () => {

    renderLogin()

    expect(
      screen.getByRole('heading', {
        name: 'Welcome back'
      })
    ).toBeInTheDocument()

    expect(
      screen.getByPlaceholderText('Enter your email')
    ).toBeRequired()

    expect(
      screen.getByPlaceholderText('Enter your password')
    ).toBeRequired()

    expect(
      screen.getByRole('button', {
        name: 'Sign In'
      })
    ).toBeEnabled()

  })

  // TEST 2: Successful form submission

  it('submits the entered credentials to the authentication provider', async () => {

    loginMock.mockResolvedValue(undefined)

    const user = userEvent.setup()

    renderLogin()

    await fillLoginForm(user)

    await user.click(
      screen.getByRole('button', {
        name: 'Sign In'
      })
    )

    expect(loginMock).toHaveBeenCalledTimes(1)

    expect(loginMock).toHaveBeenCalledWith({
      email: 'admin@example.test',
      password: 'StockFlowTest123!'
    })

  })

  // TEST 3: Invalid credentials

  it('displays the backend error for invalid credentials', async () => {

    loginMock.mockRejectedValue({
      response: {
        data: {
          message: 'Invalid email or password'
        }
      }
    })

    const user = userEvent.setup()

    renderLogin()

    await fillLoginForm(user)

    await user.click(
      screen.getByRole('button', {
        name: 'Sign In'
      })
    )

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Invalid email or password')

  })

  // TEST 4: Connection failure

  it('displays a fallback message when the backend is unavailable', async () => {

    loginMock.mockRejectedValue(
      new Error('Network error')
    )

    const user = userEvent.setup()

    renderLogin()

    await fillLoginForm(user)

    await user.click(
      screen.getByRole('button', {
        name: 'Sign In'
      })
    )

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Unable to sign in. Check your connection.'
    )

  })

  // TEST 5: Password visibility

  it('allows users to show and hide their password', async () => {

    const user = userEvent.setup()

    renderLogin()

    const passwordInput = screen.getByPlaceholderText(
      'Enter your password'
    )

    expect(passwordInput)
      .toHaveAttribute('type', 'password')

    await user.click(
      screen.getByRole('button', {
        name: 'Show password'
      })
    )

    expect(passwordInput)
      .toHaveAttribute('type', 'text')

    await user.click(
      screen.getByRole('button', {
        name: 'Hide password'
      })
    )

    expect(passwordInput)
      .toHaveAttribute('type', 'password')

  })

  // TEST 6: Empty form validation

  it('does not submit an empty login form', async () => {

    const user = userEvent.setup()

    renderLogin()

    await user.click(
      screen.getByRole('button', {
        name: 'Sign In'
      })
    )

    expect(loginMock).not.toHaveBeenCalled()

  })

  // TEST 7: Submission loading state

  it('disables login controls while authentication is pending', async () => {

    let resolveLogin

    loginMock.mockImplementation(
      () => new Promise(resolve => {
        resolveLogin = resolve
      })
    )

    const user = userEvent.setup()

    renderLogin()

    await fillLoginForm(user)

    await user.click(
      screen.getByRole('button', {
        name: 'Sign In'
      })
    )

    expect(
      screen.getByRole('button', {
        name: 'Signing in...'
      })
    ).toBeDisabled()

    expect(
      screen.getByPlaceholderText('Enter your email')
    ).toBeDisabled()

    expect(
      screen.getByPlaceholderText('Enter your password')
    ).toBeDisabled()

    expect(loginMock).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveLogin()
    })

    await waitFor(() => {

      expect(
        screen.getByRole('button', {
          name: 'Sign In'
        })
      ).toBeEnabled()

    })

  })

  // TEST 8: Authenticated user redirection

  it('redirects an already authenticated user to the dashboard', async () => {

    useAuth.mockReturnValue({
      user: {
        name: 'Test Administrator',
        role: 'admin'
      },
      loading: false,
      login: loginMock
    })

    renderLogin()

    expect(
      await screen.findByRole('heading', {
        name: 'Dashboard Page'
      })
    ).toBeInTheDocument()

  })

})
