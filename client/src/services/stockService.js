
import api from './api.js'

export async function getTransactions() {
  const response = await api.get('/stock/transactions')
  return response.data
}

export async function createTransaction(transaction) {
  const response = await api.post(
    '/stock/transactions',
    transaction
  )

  return response.data
}

export async function getStockSummary() {
  const response = await api.get('/stock/summary')
  return response.data
}
