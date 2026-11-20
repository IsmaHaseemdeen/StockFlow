
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import {
  login as loginRequest,
  getMe
} from '../services/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {

    let active = true

    function handleUnauthorized() {
      setUser(null)
    }

    window.addEventListener(
      'stockflow:unauthorized',
      handleUnauthorized
    )

    async function initializeAuth() {

      const token =
        sessionStorage.getItem('stockflow_token')

      if (!token) {
        if (active) setLoading(false)
        return
      }

      try {

        const currentUser = await getMe()

        if (active) setUser(currentUser)

      } catch {

        if (active) {
          sessionStorage.removeItem('stockflow_token')
          setUser(null)
        }

      } finally {

        if (active) setLoading(false)

      }
    }

    initializeAuth()

    return () => {

      active = false

      window.removeEventListener(
        'stockflow:unauthorized',
        handleUnauthorized
      )

    }

  }, [])

  async function login(credentials) {

    const data = await loginRequest(credentials)

    sessionStorage.setItem(
      'stockflow_token',
      data.token
    )

    setUser(data.user)

    return data.user
  }

  function logout() {

    sessionStorage.removeItem('stockflow_token')

    setUser(null)
  }

  return (

    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAdmin: user?.role === 'admin'
      }}
    >

      {children}

    </AuthContext.Provider>

  )
}

export function useAuth() {

  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
