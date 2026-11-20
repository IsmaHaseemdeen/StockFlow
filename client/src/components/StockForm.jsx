
import { useState } from 'react'

import {
  X,
  ArrowDownLeft,
  ArrowUpRight,
  LoaderCircle
} from 'lucide-react'

const reasons = {
  IN: [
    'Supplier Delivery',
    'Customer Return',
    'Stock Adjustment',
    'Other'
  ],
  OUT: [
    'Customer Sale',
    'Damaged Goods',
    'Supplier Return',
    'Internal Use',
    'Stock Adjustment',
    'Other'
  ]
}

const inputStyle =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

function StockForm({
  type,
  products,
  onSave,
  onClose
}) {
  const [form, setForm] = useState({
    productId: '',
    quantity: '',
    reason: '',
    notes: ''
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const isStockIn = type === 'IN'

  const selectedProduct = products.find(
    product => product._id === form.productId
  )

  const quantity = Number(form.quantity)

  const previousQuantity =
    selectedProduct?.quantity ?? 0

  const newQuantity = isStockIn
    ? previousQuantity + quantity
    : previousQuantity - quantity

  const insufficientStock =
    !isStockIn &&
    selectedProduct &&
    quantity > previousQuantity

  const availableProducts = products.filter(
    product => isStockIn || product.quantity > 0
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

    if (saving) return

    if (!selectedProduct) {
      setError('Please select a product.')
      return
    }

    if (
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      setError('Please enter a positive whole number.')
      return
    }

    if (insufficientStock) {
      setError('Insufficient stock available.')
      return
    }

    if (!form.reason) {
      setError('Please select a transaction reason.')
      return
    }

    setSaving(true)
    setError('')

    try {
      await onSave({
        productId: form.productId,
        type,
        quantity,
        reason: form.reason,
        notes: form.notes.trim()
      })

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to record stock movement. Refresh the history before retrying.'
      )

    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-form-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >

        {/* Form heading */}

        <div className="mb-6 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className={`rounded-xl p-3 ${
              isStockIn
                ? 'bg-green-100 text-green-600'
                : 'bg-red-100 text-red-600'
            }`}>

              {isStockIn
                ? <ArrowDownLeft size={24} />
                : <ArrowUpRight size={24} />}

            </div>

            <div>

              <h2
                id="stock-form-title"
                className="text-xl font-bold text-slate-900"
              >
                {isStockIn ? 'Stock In' : 'Stock Out'}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {isStockIn
                  ? 'Receive additional inventory'
                  : 'Remove inventory from available stock'}
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X className="text-slate-500" />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Product dropdown */}

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              Select Product
            </span>

            <select
              name="productId"
              value={form.productId}
              onChange={handleChange}
              className={inputStyle}
              required
              disabled={saving}
            >

              <option value="">
                Choose a product
              </option>

              {availableProducts.map(product => (
                <option
                  key={product._id}
                  value={product._id}
                >
                  {product.name} - {product.sku}
                  {' '}({product.quantity} available)
                </option>
              ))}

            </select>

          </label>

          {/* Current product information */}

          {selectedProduct && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

              <p className="text-sm font-semibold">
                {selectedProduct.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                SKU: {selectedProduct.sku}
              </p>

              <p className="mt-3 text-sm">
                Available Stock:
                <span className="ml-2 font-bold text-blue-600">
                  {previousQuantity} {selectedProduct.unit}
                </span>
              </p>

            </div>
          )}

          {/* Quantity */}

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              Quantity
            </span>

            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              min={1}
              step={1}
              placeholder="Enter quantity"
              className={inputStyle}
              required
              disabled={saving}
            />

          </label>

          {/* Stock balance preview */}

          {selectedProduct && quantity > 0 && (
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4">

              <div className="text-center">

                <p className="text-xs text-slate-500">
                  Current
                </p>

                <p className="mt-2 text-xl font-bold">
                  {previousQuantity}
                </p>

              </div>

              <div className="text-center">

                <p className="text-xs text-slate-500">
                  Movement
                </p>

                <p className={`mt-2 text-xl font-bold ${
                  isStockIn
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}>
                  {isStockIn ? '+' : '-'}{quantity}
                </p>

              </div>

              <div className="text-center">

                <p className="text-xs text-slate-500">
                  New Balance
                </p>

                <p className={`mt-2 text-xl font-bold ${
                  insufficientStock
                    ? 'text-red-600'
                    : 'text-blue-600'
                }`}>
                  {insufficientStock ? 'Invalid' : newQuantity}
                </p>

              </div>

            </div>
          )}

          {insufficientStock && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              Insufficient stock. Only {previousQuantity} units are available.
            </p>
          )}

          {/* Reason */}

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              Transaction Reason
            </span>

            <select
              name="reason"
              value={form.reason}
              onChange={handleChange}
              className={inputStyle}
              required
              disabled={saving}
            >

              <option value="">
                Select reason
              </option>

              {reasons[type].map(reason => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}

            </select>

          </label>

          {/* Notes */}

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              Notes (Optional)
            </span>

            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Additional transaction details..."
              rows={3}
              className={inputStyle}
              disabled={saving}
            />

          </label>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {/* Form actions */}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                Boolean(insufficientStock) ||
                !selectedProduct
              }
              className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                isStockIn
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >

              {saving && (
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
              )}

              {saving
                ? 'Processing...'
                : isStockIn
                  ? 'Confirm Stock In'
                  : 'Confirm Stock Out'}

            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default StockForm
