
import api from './api.js'

export async function login(credentials) {

  const response = await api.post(
    '/auth/login',
    credentials
  )

  return response.data
}

export async function getMe() {

  const response = await api.get('/auth/me')

  return response.data
}

export async function changePassword(data) {

  const response = await api.patch(
    '/auth/password',
    data
  )

  return response.data
}
