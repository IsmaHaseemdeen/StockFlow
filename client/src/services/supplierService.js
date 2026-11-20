
import api from './api.js'

export async function getSuppliers() {
  const response = await api.get('/suppliers')
  return response.data
}

export async function createSupplier(supplier) {
  const response = await api.post('/suppliers', supplier)
  return response.data
}

export async function updateSupplier(id, supplier) {
  const response = await api.put(`/suppliers/${id}`, supplier)
  return response.data
}

export async function deleteSupplier(id) {
  const response = await api.delete(`/suppliers/${id}`)
  return response.data
}
