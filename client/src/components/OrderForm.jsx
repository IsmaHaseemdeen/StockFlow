
import { useState } from 'react'

import {
  X,
  Plus,
  Trash2,
  Truck,
  ShoppingCart,
  LoaderCircle
} from 'lucide-react'

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 2
})

const inputStyle =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100'

function OrderForm({
  type,
  products,
  suppliers,
  onSave,
  onClose
}) {
  const isPurchase = type === 'PURCHASE'

  const [supplierId, setSupplierId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [notes, setNotes] = useState('')

  const [items, setItems] = useState([
    { id: 1, productId: '', quantity: 1 }
  ])

  const [nextId, setNextId] = useState(2)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const activeSuppliers = suppliers.filter(
    supplier => supplier.status === 'Active'
  )

  const selectedSupplier = suppliers.find(
    supplier => supplier._id === supplierId
  )

  // Available products depend on order type

  const availableProducts = products.filter(product =>
    isPurchase
      ? selectedSupplier &&
        product.supplier === selectedSupplier.name
      : product.quantity > 0
  )

  function getProduct(productId) {
    return products.find(
      product => product._id === productId
    )
  }

  function getUnitPrice(product) {
    if (!product) return 0

    return isPurchase
      ? product.costPrice
      : product.price
  }

  function getSubtotal(item) {
    return Math.round(
      getUnitPrice(getProduct(item.productId)) *
      Number(item.quantity) * 100
    ) / 100
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + getSubtotal(item),
    0
  )

  function handleSupplierChange(e) {
    setSupplierId(e.target.value)

    setItems([
      { id: nextId, productId: '', quantity: 1 }
    ])

    setNextId(previous => previous + 1)
    setError('')
  }

  function addItem() {
    setItems(previous => [
      ...previous,
      {
        id: nextId,
        productId: '',
        quantity: 1
      }
    ])

    setNextId(previous => previous + 1)
  }

  function removeItem(id) {
    setItems(previous =>
      previous.filter(item => item.id !== id)
    )
  }

  function updateItem(id, field, value) {
    setItems(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, [field]: value }
          : item
      )
    )

    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (saving) return

    if (isPurchase && !selectedSupplier) {
      setError('Please select a supplier.')
      return
    }

    if (!isPurchase && !customerName.trim()) {
      setError('Customer name is required.')
      return
    }

    const usedProducts = new Set()

    for (const item of items) {
      const product = getProduct(item.productId)
      const quantity = Number(item.quantity)

      if (!product) {
        setError('Please select a product for every item.')
        return
      }

      if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        setError('Quantities must be positive whole numbers.')
        return
      }

      if (usedProducts.has(item.productId)) {
        setError('A product cannot appear twice.')
        return
      }

      usedProducts.add(item.productId)

      if (
        isPurchase &&
        product.supplier !== selectedSupplier.name
      ) {
        setError('Product does not belong to the selected supplier.')
        return
      }

      if (!isPurchase && quantity > product.quantity) {
        setError(`Insufficient stock for ${product.name}.`)
        return
      }
    }

    setSaving(true)
    setError('')

    try {
      await onSave({
        type,
        supplierId: isPurchase ? supplierId : undefined,
        customerName: isPurchase ? undefined : customerName.trim(),
        items: items.map(item => ({
          productId: item.productId,
          quantity: Number(item.quantity)
        })),
        notes: notes.trim()
      })

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to create order. Check the order history before retrying.'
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
        aria-labelledby="order-form-title"
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >

        {/* Header */}

        <div className="mb-6 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className={`rounded-xl p-3 ${
              isPurchase
                ? 'bg-blue-100 text-blue-600'
                : 'bg-green-100 text-green-600'
            }`}>

              {isPurchase
                ? <Truck size={24} />
                : <ShoppingCart size={24} />}

            </div>

            <div>
              <h2 id="order-form-title" className="text-xl font-bold">
                {isPurchase
                  ? 'New Purchase Order'
                  : 'New Sales Order'}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Create a new inventory order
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

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Supplier or customer */}

          {isPurchase ? (
            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Supplier
              </span>

              <select
                value={supplierId}
                onChange={handleSupplierChange}
                className={inputStyle}
                required
                disabled={saving}
              >
                <option value="">Select supplier</option>

                {activeSuppliers.map(supplier => (
                  <option
                    key={supplier._id}
                    value={supplier._id}
                  >
                    {supplier.name}
                  </option>
                ))}

              </select>

            </label>
          ) : (
            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Customer Name
              </span>

              <input
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="Enter customer or company name"
                className={inputStyle}
                required
                disabled={saving}
              />

            </label>
          )}

          {/* Order items */}

          <div className="flex items-center justify-between">

            <h3 className="font-semibold">
              Order Items
            </h3>

            <button
              type="button"
              onClick={addItem}
              disabled={saving || items.length >= 200}
              className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100"
            >
              <Plus size={16} />
              Add Item
            </button>

          </div>

          {items.map((item, index) => {
            const product = getProduct(item.productId)

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >

                <div className="mb-3 flex items-center justify-between">

                  <p className="text-xs font-semibold text-slate-500">
                    ITEM {index + 1}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1 || saving}
                    aria-label={`Remove item ${index + 1}`}
                    className="text-red-600 disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

                <label className="block">

                  <span className="mb-1 block text-xs font-medium">
                    Product
                  </span>

                  <select
                    value={item.productId}
                    onChange={e =>
                      updateItem(
                        item.id,
                        'productId',
                        e.target.value
                      )
                    }
                    className={inputStyle}
                    required
                    disabled={saving || (isPurchase && !supplierId)}
                  >

                    <option value="">
                      Select product
                    </option>

                    {availableProducts
                      .filter(p =>
                        p._id === item.productId ||
                        !items.some(
                          other =>
                            other.id !== item.id &&
                            other.productId === p._id
                        )
                      )
                      .map(p => (
                        <option key={p._id} value={p._id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}

                  </select>

                </label>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">

                  <label>

                    <span className="mb-1 block text-xs font-medium">
                      Quantity
                    </span>

                    <input
                      type="number"
                      min={1}
                      step={1}
                      max={!isPurchase && product
                        ? product.quantity
                        : undefined}
                      value={item.quantity}
                      onChange={e =>
                        updateItem(
                          item.id,
                          'quantity',
                          e.target.value
                        )
                      }
                      className={inputStyle}
                      required
                      disabled={saving}
                    />

                  </label>

                  <div>
                    <p className="mb-1 text-xs text-slate-500">
                      Unit Price
                    </p>

                    <p className="py-2 font-semibold">
                      {currency.format(getUnitPrice(product))}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-slate-500">
                      Subtotal
                    </p>

                    <p className="py-2 font-semibold text-blue-600">
                      {currency.format(getSubtotal(item))}
                    </p>
                  </div>

                </div>

                {product && (
                  <p className="mt-2 text-xs text-slate-500">
                    Current stock: {product.quantity} {product.unit}
                  </p>
                )}

                {!isPurchase &&
                  product &&
                  Number(item.quantity) > product.quantity && (
                    <p className="mt-2 text-xs text-red-600">
                      Insufficient stock available.
                    </p>
                  )}

              </div>
            )
          })}

          {isPurchase &&
            selectedSupplier &&
            availableProducts.length === 0 && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                No products are assigned to this supplier.
              </p>
            )}

          {/* Notes */}

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              Notes (Optional)
            </span>

            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              className={inputStyle}
              disabled={saving}
              placeholder="Additional order information..."
            />

          </label>

          {/* Order totals */}

          <div className="rounded-xl bg-blue-50 p-4">

            <p className="text-sm text-blue-700">
              Total Order Amount
            </p>

            <p className="mt-2 wrap-break-word text-2xl font-bold text-blue-900">
              {currency.format(totalAmount)}
            </p>

            <p className="mt-2 text-xs text-blue-600">
              Inventory will update only when this order is completed.
            </p>

          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Actions */}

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
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >

              {saving && (
                <LoaderCircle size={16} className="animate-spin" />
              )}

              {saving ? 'Creating...' : 'Create Order'}

            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default OrderForm
