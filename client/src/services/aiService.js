import api from './api.js'

export async function searchProductsAI(query, limit = 20) {
  const response = await api.post(
    '/ai/search',
    {
      query,
      limit
    },
    {
      timeout: 120000
    }
  )

  return response.data
}

export async function reindexProductsAI() {
  const response = await api.post(
    '/ai/reindex',
    {},
    {
      timeout: 120000
    }
  )

  return response.data
}
