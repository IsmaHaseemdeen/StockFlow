
import axios from 'axios'

const api = axios.create({

  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api',

  headers: {
    'Content-Type': 'application/json'
  },

  timeout: 15000

})

// Automatically attach authentication token

api.interceptors.request.use(config => {

  const token = sessionStorage.getItem('stockflow_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Handle expired or invalid sessions

api.interceptors.response.use(

  response => response,

  error => {

    if (
      error.response?.status === 401 &&
      error.config?.url !== '/auth/login'
    ) {

      sessionStorage.removeItem('stockflow_token')

      window.dispatchEvent(
        new Event('stockflow:unauthorized')
      )
    }

    return Promise.reject(error)
  }

)

export default api
