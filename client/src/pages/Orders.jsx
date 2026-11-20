
import { useState, useEffect } from 'react'

import {
  Plus,
  Truck,
  ShoppingCart,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw
} from 'lucide-react'

import StatCard from '../components/StatCard'
import OrderForm from '../components/OrderForm'

import { getProducts } from '../services/productService.js'
import { getSuppliers } from '../services/supplierService.js'

import {
  getOrders,
  createOrder,
  completeOrder,
  cancelOrder
} from '../services/orderService.js'

const ITEMS_PER_PAGE = 10

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 2
})

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Colombo'
})

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-700',
  Completed: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700'
}

function Orders() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [suppliers, setSuppliers] = useState([])

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const [formType, setFormType] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [processingId, setProcessingId] = useState(null)

  // Load all required data

  useEffect(() => {
    let active = true

    Promise.all([
      getOrders(),
      getProducts(),
      getSuppliers()
    ])
      .then(([orderData, productData, supplierData]) => {
        if (active) {
          setOrders(orderData)
          setProducts(productData)
          setSuppliers(supplierData)
          setLoaded(true)
        }
      })
      .catch(error => {
        if (active) {
          setError(
            error.response?.data?.message ||
            'Unable to load orders.'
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

  async function refreshData() {
    const [
      orderData,
      productData,
      supplierData
    ] = await Promise.all([
      getOrders(),
      getProducts(),
      getSuppliers()
    ])

    setOrders(orderData)
    setProducts(productData)
    setSuppliers(supplierData)
    setLoaded(true)
  }

  async function handleRefresh() {
    setRefreshing(true)
    setError('')

    try {
      await refreshData()
    } catch {
      setError('Unable to refresh order data.')
    } finally {
      setRefreshing(false)
    }
  }

  // Dynamic statistics

  const pendingCount = orders.filter(
    order => order.status === 'Pending'
  ).length

  const completedCount = orders.filter(
    order => order.status === 'Completed'
  ).length

  const cancelledCount = orders.filter(
    order => order.status === 'Cancelled'
  ).length

  const totalPurchases = orders
    .filter(order =>
      order.type === 'PURCHASE' &&
      order.status === 'Completed'
    )
    .reduce(
      (sum, order) => sum + order.totalAmount,
      0
    )

  const totalSales = orders
    .filter(order =>
      order.type === 'SALE' &&
      order.status === 'Completed'
    )
    .reduce(
      (sum, order) => sum + order.totalAmount,
      0
    )

  // Search and filtering

  const filteredOrders = orders.filter(order => {
    const term = search.trim().toLowerCase()

    const matchesSearch = [
      order.orderNumber,
      order.customerName,
      order.supplierName,
      ...order.items.map(item => item.productName)
    ].some(value =>
      (value || '').toLowerCase().includes(term)
    )

    const matchesType =
      !typeFilter || order.type === typeFilter

    const matchesStatus =
      !statusFilter || order.status === statusFilter

    return matchesSearch && matchesType && matchesStatus
  })

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ITEMS_PER_PAGE)
  )

  const currentPage = Math.min(page, totalPages)

  const startIndex =
    (currentPage - 1) * ITEMS_PER_PAGE

  const visibleOrders = filteredOrders.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  )

  // Create order

  async function handleSave(formData) {
    setError('')
    setMessage('')

    const created = await createOrder(formData)

    setOrders(previous => [created, ...previous])

    setFormType(null)
    setPage(1)
    setSearch('')
    setTypeFilter('')
    setStatusFilter('')

    setMessage('Order created successfully.')
  }

  // Complete or cancel order

  async function handleOrderAction(order, action) {
    if (processingId) return

    const confirmed = window.confirm(
      action === 'complete'
        ? 'Complete this order and update inventory?'
        : 'Cancel this order?'
    )

    if (!confirmed) return

    setProcessingId(order._id)
    setError('')
    setMessage('')

    try {
      const result = action === 'complete'
        ? await completeOrder(order._id)
        : await cancelOrder(order._id)

      setOrders(previous =>
        previous.map(item =>
          item._id === order._id
            ? result.order
            : item
        )
      )

      setSelectedOrder(previous =>
        previous?._id === order._id
          ? result.order
          : previous
      )

      setMessage(
        action === 'complete'
          ? 'Order completed and inventory updated.'
          : 'Order cancelled successfully.'
      )

      try {
        await refreshData()
      } catch {
        setLoaded(false)
        setError('Order saved, but data could not be refreshed.')
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Order operation failed. Refresh before retrying.'
      )
    } finally {
      setProcessingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-slate-500">
        <LoaderCircle className="animate-spin text-blue-600" />
        Loading orders...
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Orders
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage purchase orders and customer sales
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={handleRefresh}
            disabled={refreshing || Boolean(processingId)}
            aria-label="Refresh orders"
            className="rounded-lg border border-slate-300 bg-white p-3 text-slate-600"
          >
            <RefreshCw
              size={18}
              className={refreshing ? 'animate-spin' : ''}
            />
          </button>

          <button
            onClick={() => setFormType('PURCHASE')}
            disabled={!loaded || refreshing || Boolean(processingId)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={18} />
            Purchase Order
          </button>

          <button
            onClick={() => setFormType('SALE')}
            disabled={!loaded || refreshing || Boolean(processingId)}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            <Plus size={18} />
            Sales Order
          </button>

        </div>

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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Orders"
          value={loaded ? orders.length : '—'}
          icon={ClipboardList}
          color="bg-blue-100 text-blue-600"
          description="All recorded orders"
        />

        <StatCard
          title="Pending Orders"
          value={loaded ? pendingCount : '—'}
          icon={Clock}
          color="bg-amber-100 text-amber-600"
          description="Awaiting completion"
        />

        <StatCard
          title="Completed Orders"
          value={loaded ? completedCount : '—'}
          icon={CheckCircle}
          color="bg-green-100 text-green-600"
          description="Successfully processed"
        />

        <StatCard
          title="Cancelled Orders"
          value={loaded ? cancelledCount : '—'}
          icon={XCircle}
          color="bg-red-100 text-red-600"
          description="Cancelled transactions"
        />

      </div>

      {/* Financial summary */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Truck size={24} />
            </div>

            <div className="min-w-0">
              <p className="text-sm text-slate-500">
                Completed Purchase Value
              </p>

              <p className="mt-1 wrap-break-word text-xl font-bold">
                {loaded ? currency.format(totalPurchases) : '—'}
              </p>
            </div>

          </div>

        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <ShoppingCart size={24} />
            </div>

            <div className="min-w-0">
              <p className="text-sm text-slate-500">
                Completed Sales Value
              </p>

              <p className="mt-1 wrap-break-word text-xl font-bold text-green-600">
                {loaded ? currency.format(totalSales) : '—'}
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* Order history */}

      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        <h2 className="text-lg font-semibold">
          Order History
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          View and manage recorded orders
        </p>

        {/* Filters */}

        <div className="mb-6 mt-5 flex flex-wrap items-center gap-4">

          <div className="relative min-w-48 flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search order, customer or supplier..."
              aria-label="Search orders"
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />

          </div>

          <select
            value={typeFilter}
            onChange={e => {
              setTypeFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filter order type"
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
          >
            <option value="">All Types</option>
            <option value="PURCHASE">Purchase Orders</option>
            <option value="SALE">Sales Orders</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filter order status"
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

        </div>

        {/* Orders table */}

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Order / Date</th>
                <th className="p-4">Type</th>
                <th className="p-4">Supplier / Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>

              {visibleOrders.map(order => (
                <tr
                  key={order._id}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >

                  <td className="p-4">

                    <p
                      title={order.orderNumber}
                      className="whitespace-nowrap font-semibold text-blue-600"
                    >
                      {order.orderNumber.slice(0, 12)}...
                    </p>

                    <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
                      {dateFormatter.format(new Date(order.orderDate))}
                    </p>

                  </td>

                  <td className="p-4">

                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                      order.type === 'PURCHASE'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-violet-100 text-violet-700'
                    }`}>
                      {order.type === 'PURCHASE'
                        ? 'Purchase'
                        : 'Sale'}
                    </span>

                  </td>

                  <td className="p-4">
                    {order.type === 'PURCHASE'
                      ? order.supplierName
                      : order.customerName}
                  </td>

                  <td className="p-4">
                    {order.items.length}
                  </td>

                  <td className="whitespace-nowrap p-4 font-semibold">
                    {currency.format(order.totalAmount)}
                  </td>

                  <td className="p-4">

                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${statusStyles[order.status]}`}>
                      {order.status}
                    </span>

                  </td>

                  <td className="p-4">

                    <div className="flex gap-2">

                      <button
                        onClick={() => setSelectedOrder(order)}
                        disabled={Boolean(processingId)}
                        title="View order"
                        aria-label="View order details"
                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                      >
                        <Eye size={16} />
                      </button>

                      {order.status === 'Pending' && (
                        <>

                          <button
                            onClick={() =>
                              handleOrderAction(order, 'complete')
                            }
                            disabled={Boolean(processingId) || refreshing}
                            title="Complete order"
                            aria-label="Complete order"
                            className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100 disabled:opacity-50"
                          >
                            {processingId === order._id
                              ? <LoaderCircle size={16} className="animate-spin" />
                              : <CheckCircle size={16} />}
                          </button>

                          <button
                            onClick={() =>
                              handleOrderAction(order, 'cancel')
                            }
                            disabled={Boolean(processingId) || refreshing}
                            title="Cancel order"
                            aria-label="Cancel order"
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            <XCircle size={16} />
                          </button>

                        </>
                      )}

                    </div>

                  </td>

                </tr>
              ))}

              {visibleOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-500"
                  >
                    {loaded
                      ? 'No orders found. Create your first order.'
                      : 'Order data unavailable.'}
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        {/* Pagination */}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">

          <p className="text-sm text-slate-500">
            Showing {filteredOrders.length === 0 ? 0 : startIndex + 1}
            {' - '}
            {Math.min(
              startIndex + ITEMS_PER_PAGE,
              filteredOrders.length
            )}
            {' of '}
            {filteredOrders.length} orders
          </p>

          <div className="flex items-center gap-3">

            <button
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="rounded-lg border border-slate-300 p-2 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm text-slate-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="rounded-lg border border-slate-300 p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>

        </div>

      </div>

      {/* Create Order modal */}

      {formType && (
        <OrderForm
          type={formType}
          products={products}
          suppliers={suppliers}
          onSave={handleSave}
          onClose={() => setFormType(null)}
        />
      )}

      {/* Order details modal */}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
          >

            <div className="mb-6 flex items-center justify-between">

              <h2 id="order-details-title" className="text-xl font-bold">
                Order Details
              </h2>

              <button
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X className="text-slate-500" />
              </button>

            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">

              {[
                ['Order Reference', selectedOrder.orderNumber],
                ['Order Type', selectedOrder.type === 'PURCHASE' ? 'Purchase Order' : 'Sales Order'],
                ['Date', dateFormatter.format(new Date(selectedOrder.orderDate))],
                ['Status', selectedOrder.status],
                [
                  selectedOrder.type === 'PURCHASE'
                    ? 'Supplier'
                    : 'Customer',
                  selectedOrder.supplierName || selectedOrder.customerName
                ]
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">

                  <p className="text-xs text-slate-500">
                    {label}
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-semibold">
                    {value}
                  </p>

                </div>
              ))}

            </div>

            <h3 className="mb-3 mt-6 font-semibold">
              Order Items
            </h3>

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-slate-500">

                  <tr>
                    <th className="p-3">Product</th>
                    <th className="p-3">Qty</th>
                    <th className="p-3">Unit Price</th>
                    <th className="p-3">Subtotal</th>
                  </tr>

                </thead>

                <tbody>

                  {selectedOrder.items.map(item => (
                    <tr
                      key={item.product}
                      className="border-b border-slate-100"
                    >

                      <td className="p-3">

                        <p className="font-medium">
                          {item.productName}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {item.sku}
                        </p>

                      </td>

                      <td className="p-3">
                        {item.quantity}
                      </td>

                      <td className="whitespace-nowrap p-3">
                        {currency.format(item.unitPrice)}
                      </td>

                      <td className="whitespace-nowrap p-3 font-semibold">
                        {currency.format(item.subtotal)}
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

            <div className="mt-5 rounded-lg bg-blue-50 p-4 text-right">

              <p className="text-sm text-blue-700">
                Total Amount
              </p>

              <p className="mt-1 text-2xl font-bold text-blue-900">
                {currency.format(selectedOrder.totalAmount)}
              </p>

            </div>

            {selectedOrder.notes && (
              <div className="mt-5">
                <p className="text-xs font-medium text-slate-500">
                  Notes
                </p>

                <p className="mt-2 text-sm text-slate-700">
                  {selectedOrder.notes}
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm hover:bg-slate-200"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}

export default Orders
