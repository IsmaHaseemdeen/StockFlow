
import api from './api.js'

export async function getOrders() {
  const response = await api.get('/orders')
  return response.data
}

export async function getOrderById(id) {
  const response = await api.get(`/orders/${id}`)
  return response.data
}

export async function getOrderSummary() {
  const response = await api.get('/orders/summary')
  return response.data
}

export async function createOrder(order) {
  const response = await api.post('/orders', order)
  return response.data
}

export async function completeOrder(id) {
  const response = await api.patch(`/orders/${id}/complete`)
  return response.data
}

export async function cancelOrder(id) {
  const response = await api.patch(`/orders/${id}/cancel`)
  return response.data
}
