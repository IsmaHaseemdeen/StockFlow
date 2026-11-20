
import { useState, useEffect } from 'react'

import {
  Truck,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  CheckCircle,
  Building2,
  Mail,
  Phone,
  MapPin,
  LoaderCircle
} from 'lucide-react'

import StatCard from '../components/StatCard'

import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier
} from '../services/supplierService.js'

const emptyForm = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  description: '',
  status: 'Active'
}

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 0
})

const inputStyle =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500'

function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    let active = true

    getSuppliers()
      .then(data => {
        if (active) setSuppliers(data)
      })
      .catch(() => {
        if (active) {
          setError('Unable to load suppliers.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const activeCount = suppliers.filter(
    supplier => supplier.status === 'Active'
  ).length

  const productCount = suppliers.reduce(
    (total, supplier) => total + supplier.productCount,
    0
  )

  const filteredSuppliers = suppliers.filter(supplier => {
    const term = search.trim().toLowerCase()

    const matchesSearch = [
      supplier.name,
      supplier.contactPerson,
      supplier.city,
      supplier.email
    ].some(value =>
      (value || '').toLowerCase().includes(term)
    )

    const matchesStatus =
      !statusFilter || supplier.status === statusFilter

    return matchesSearch && matchesStatus
  })

  function openForm(supplier = null) {
    setEditing(supplier)

    setForm(
      supplier
        ? Object.fromEntries(
            Object.keys(emptyForm).map(key => [
              key,
              supplier[key] ?? emptyForm[key]
            ])
          )
        : { ...emptyForm }
    )

    setFormError('')
    setShowForm(true)
  }

  function handleChange(e) {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setFormError('')
  }

  async function handleSave(e) {
    e.preventDefault()

    if (saving) return

    if (!form.name.trim()) {
      setFormError('Supplier name is required.')
      return
    }

    setSaving(true)
    setFormError('')
    setError('')
    setMessage('')

    try {
      if (editing) {
        await updateSupplier(editing._id, form)
      } else {
        await createSupplier(form)
      }

      setShowForm(false)

      setMessage(
        editing
          ? 'Supplier updated successfully.'
          : 'Supplier added successfully.'
      )

      try {
        setSuppliers(await getSuppliers())
      } catch {
        setError('Saved, but unable to refresh suppliers.')
      }

    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        'Unable to save supplier.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(supplier) {
    if (deletingId) return

    setError('')
    setMessage('')

    if (supplier.productCount > 0) {
      setError('Cannot delete a supplier associated with products.')
      return
    }

    if (!window.confirm(`Delete ${supplier.name}?`)) {
      return
    }

    setDeletingId(supplier._id)

    try {
      await deleteSupplier(supplier._id)

      setSuppliers(previous =>
        previous.filter(item => item._id !== supplier._id)
      )

      setMessage('Supplier deleted successfully.')

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to delete supplier.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-slate-500">
        <LoaderCircle className="animate-spin text-blue-600" />
        Loading suppliers...
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Suppliers
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your supplier network and contact information
          </p>
        </div>

        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Supplier
        </button>

      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

        <StatCard
          title="Total Suppliers"
          value={suppliers.length}
          icon={Truck}
          color="bg-blue-100 text-blue-600"
          description="Registered suppliers"
        />

        <StatCard
          title="Active Suppliers"
          value={activeCount}
          icon={CheckCircle}
          color="bg-green-100 text-green-600"
          description="Current supplier network"
        />

        <StatCard
          title="Supplied Products"
          value={productCount}
          icon={Package}
          color="bg-violet-100 text-violet-600"
          description="Associated inventory products"
        />

      </div>

      {/* Search and filters */}

      <div className="flex flex-wrap gap-4">

        <div className="relative min-w-48 flex-1">

          <Search
            size={18}
            className="absolute left-3 top-3.5 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search suppliers, contacts or cities..."
            aria-label="Search suppliers"
            className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />

        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          aria-label="Filter supplier status"
          className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

      </div>

      {/* Supplier cards */}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">

        {filteredSuppliers.map(supplier => (
          <div
            key={supplier._id}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >

            <div className="flex items-center justify-between gap-3">

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Building2 size={25} />
              </div>

              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                supplier.status === 'Active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {supplier.status}
              </span>

            </div>

            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              {supplier.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {supplier.contactPerson || 'No contact person'}
            </p>

            {/* Contact details */}

            <div className="mt-4 space-y-3 text-sm text-slate-600">

              <div className="flex items-center gap-2">
                <Mail size={16} className="shrink-0 text-slate-400" />
                <span className="wrap-break-word">
                  {supplier.email || 'No email'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Phone size={16} className="shrink-0 text-slate-400" />
                {supplier.phone || 'No phone number'}
              </div>

              <div className="flex items-center gap-2">
                <MapPin size={16} className="shrink-0 text-slate-400" />
                {supplier.city || 'No location'}
              </div>

            </div>

            {/* Inventory statistics */}

            <div className="mt-5 grid grid-cols-2 gap-3">

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">
                  Products
                </p>

                <p className="mt-1 text-xl font-bold">
                  {supplier.productCount}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">
                  Stock Units
                </p>

                <p className="mt-1 text-xl font-bold">
                  {supplier.totalUnits.toLocaleString()}
                </p>
              </div>

            </div>

            <div className="mt-4">
              <p className="text-xs text-slate-500">
                Inventory Value
              </p>

              <p className="mt-1 wrap-break-word font-semibold text-green-600">
                {currency.format(supplier.inventoryValue)}
              </p>
            </div>

            {/* Actions */}

            <div className="mt-5 flex gap-3 border-t border-slate-100 pt-4">

              <button
                onClick={() => openForm(supplier)}
                disabled={Boolean(deletingId)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-600 hover:bg-blue-100"
              >
                <Pencil size={15} />
                Edit
              </button>

              <button
                onClick={() => handleDelete(supplier)}
                disabled={Boolean(deletingId)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                {deletingId === supplier._id
                  ? <LoaderCircle size={15} className="animate-spin" />
                  : <Trash2 size={15} />}
                Delete
              </button>

            </div>

          </div>
        ))}

      </div>

      {filteredSuppliers.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No suppliers found.
        </div>
      )}

      <p className="text-sm text-slate-500">
        Showing {filteredSuppliers.length} of {suppliers.length} suppliers
      </p>

      {/* Add or edit supplier modal */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="supplier-form-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
          >

            <div className="mb-6 flex items-center justify-between">

              <h2 id="supplier-form-title" className="text-xl font-bold">
                {editing ? 'Edit Supplier' : 'Add Supplier'}
              </h2>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                aria-label="Close form"
              >
                <X className="text-slate-500" />
              </button>

            </div>

            <form onSubmit={handleSave} className="space-y-4">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {[
                  { name: 'name', label: 'Company Name' },
                  { name: 'contactPerson', label: 'Contact Person' },
                  { name: 'email', label: 'Email', type: 'email' },
                  { name: 'phone', label: 'Phone Number', type: 'tel' },
                  { name: 'city', label: 'City' }
                ].map(field => (
                  <label key={field.name} className="block">

                    <span className="mb-1 block text-sm font-medium">
                      {field.label}
                    </span>

                    <input
                      name={field.name}
                      type={field.type || 'text'}
                      value={form[field.name]}
                      onChange={handleChange}
                      className={inputStyle}
                      required={field.name === 'name'}
                      disabled={saving}
                    />

                  </label>
                ))}

                <label className="block">

                  <span className="mb-1 block text-sm font-medium">
                    Status
                  </span>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={inputStyle}
                    disabled={saving}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>

                </label>

              </div>

              <label className="block">

                <span className="mb-1 block text-sm font-medium">
                  Address
                </span>

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  className={inputStyle}
                  rows={2}
                  disabled={saving}
                />

              </label>

              <label className="block">

                <span className="mb-1 block text-sm font-medium">
                  Description
                </span>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className={inputStyle}
                  rows={3}
                  disabled={saving}
                />

              </label>

              {formError && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-4">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editing
                      ? 'Update Supplier'
                      : 'Save Supplier'}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  )
}

export default Suppliers
