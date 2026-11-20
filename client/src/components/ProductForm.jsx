
import { useState, useEffect } from 'react'
import { X, Lock, Info } from 'lucide-react'

import { getCategories } from '../services/categoryService.js'
import { getSuppliers } from '../services/supplierService.js'

function ProductForm({ product, onSave, onClose }) {
  const isEditing = Boolean(product)

  const [form, setForm] = useState({
    name: product?.name ?? '',
    sku: product?.sku ?? '',
    category: product?.category ?? '',
    description: product?.description ?? '',
    supplier: product?.supplier ?? '',
    costPrice: product?.costPrice ?? '',
    price: product?.price ?? '',
    quantity: product?.quantity ?? 0,
    minimum: product?.minimum ?? 10,
    unit: product?.unit ?? 'pcs'
  })

  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingError, setLoadingError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const inputStyle =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100'

  useEffect(() => {
    let active = true

    Promise.all([
      getCategories(),
      getSuppliers()
    ])
      .then(([categoryData, supplierData]) => {
        if (active) {
          setCategories(categoryData)
          setSuppliers(supplierData)
        }
      })
      .catch(() => {
        if (active) {
          setLoadingError(
            'Unable to load categories or suppliers.'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const availableSuppliers = suppliers.filter(
    supplier =>
      supplier.status === 'Active' ||
      supplier.name === product?.supplier
  )

  function handleChange(e) {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (saving || loading || loadingError) return

    if (!form.name.trim() || !form.sku.trim()) {
      setError('Product name and SKU are required.')
      return
    }

    if (!categories.some(
      item => item.name === form.category
    )) {
      setError('Please select a valid category.')
      return
    }

    if (
      form.supplier &&
      !availableSuppliers.some(
        item => item.name === form.supplier
      )
    ) {
      setError('Please select a valid supplier.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        costPrice: Number(form.costPrice),
        price: Number(form.price),
        minimum: Number(form.minimum)
      }

      // Existing stock cannot be edited directly

      if (isEditing) {
        delete payload.quantity
      } else {
        payload.quantity = Number(form.quantity)
      }

      await onSave(payload)

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Failed to save product.'
      )
    } finally {
      setSaving(false)
    }
  }

  const fields = [
    { name: 'name', label: 'Product Name' },
    { name: 'sku', label: 'SKU' },
    {
      name: 'costPrice',
      label: 'Cost Price (LKR)',
      type: 'number',
      step: '0.01'
    },
    {
      name: 'price',
      label: 'Selling Price (LKR)',
      type: 'number',
      step: '0.01'
    },
    {
      name: 'minimum',
      label: 'Minimum Stock Level',
      type: 'number',
      step: '1'
    },
    { name: 'unit', label: 'Unit' }
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >

        <div className="mb-6 flex items-center justify-between">

          <h2
            id="product-form-title"
            className="text-xl font-bold text-slate-900"
          >
            {isEditing ? 'Edit Product' : 'Add Product'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X className="text-slate-500" />
          </button>

        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {fields.map(field => (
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
                  min={field.type === 'number' ? 0 : undefined}
                  step={field.step}
                  required
                  disabled={saving}
                />

              </label>
            ))}

            {/* Protected stock quantity */}

            <label className="block">

              <span className="mb-1 block text-sm font-medium">
                {isEditing ? 'Current Stock' : 'Opening Stock'}
              </span>

              <div className="relative">

                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  min={0}
                  step={1}
                  required
                  disabled={saving || isEditing}
                  className={inputStyle}
                />

                {isEditing && (
                  <Lock
                    size={16}
                    className="absolute right-3 top-2.5 text-slate-400"
                  />
                )}

              </div>

            </label>

            {/* Category dropdown */}

            <label className="block">

              <span className="mb-1 block text-sm font-medium">
                Category
              </span>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputStyle}
                disabled={saving || loading || Boolean(loadingError)}
                required
              >

                <option value="">
                  {loading
                    ? 'Loading categories...'
                    : 'Select category'}
                </option>

                {categories.map(category => (
                  <option
                    key={category._id}
                    value={category.name}
                  >
                    {category.name}
                  </option>
                ))}

              </select>

            </label>

          </div>

          {/* Stock information */}

          <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3">

            <Info
              size={18}
              className="mt-0.5 shrink-0 text-blue-600"
            />

            <p className="text-xs leading-relaxed text-blue-700">
              {isEditing
                ? 'Stock quantity is protected. Use the Stock Management page to receive or issue inventory.'
                : 'Opening stock is the initial quantity of this product. Future quantity changes must be recorded through Stock Management.'}
            </p>

          </div>

          {/* Supplier dropdown */}

          <label className="block">

            <span className="mb-1 block text-sm font-medium">
              Supplier
            </span>

            <select
              name="supplier"
              value={form.supplier}
              onChange={handleChange}
              className={inputStyle}
              disabled={saving || loading || Boolean(loadingError)}
            >

              <option value="">
                {loading
                  ? 'Loading suppliers...'
                  : 'Select supplier (optional)'}
              </option>

              {availableSuppliers.map(supplier => (
                <option
                  key={supplier._id}
                  value={supplier.name}
                >
                  {supplier.name}
                  {supplier.status === 'Inactive'
                    ? ' (Inactive)'
                    : ''}
                </option>
              ))}

            </select>

          </label>

          {/* Description */}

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

          {(error || loadingError) && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {error || loadingError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-4">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                loading ||
                Boolean(loadingError) ||
                categories.length === 0
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Update Product'
                  : 'Save Product'}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default ProductForm
