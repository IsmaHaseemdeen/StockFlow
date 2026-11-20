
import { useState, useEffect } from 'react'

import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Activity,
  Search,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw
} from 'lucide-react'

import StatCard from '../components/StatCard'
import StockForm from '../components/StockForm'

import { getProducts } from '../services/productService.js'

import {
  getTransactions,
  createTransaction,
  getStockSummary
} from '../services/stockService.js'

const ITEMS_PER_PAGE = 10

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Colombo'
})

function StockManagement() {

  const [products, setProducts] = useState([])
  const [transactions, setTransactions] = useState([])

  const [summary, setSummary] = useState({
    totalTransactions: 0,
    totalStockIn: 0,
    totalStockOut: 0,
    netMovement: 0
  })

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)

  const [formType, setFormType] = useState(null)

  // Load inventory and transaction data

  useEffect(() => {
    let active = true

    Promise.all([
      getProducts(),
      getTransactions(),
      getStockSummary()
    ])
      .then(([productData, transactionData, summaryData]) => {
        if (active) {
          setProducts(productData)
          setTransactions(transactionData)
          setSummary(summaryData)
          setLoaded(true)
        }
      })
      .catch(error => {
        if (active) {
          setError(
            error.response?.data?.message ||
            'Unable to load stock information.'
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

  // Retrieve the latest data

  async function refreshData() {
    const [
      productData,
      transactionData,
      summaryData
    ] = await Promise.all([
      getProducts(),
      getTransactions(),
      getStockSummary()
    ])

    setProducts(productData)
    setTransactions(transactionData)
    setSummary(summaryData)
    setLoaded(true)
  }

  async function handleRefresh() {
    setRefreshing(true)
    setError('')

    try {
      await refreshData()

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to refresh stock information.'
      )

    } finally {
      setRefreshing(false)
    }
  }

  // Record a new transaction

  async function handleSave(formData) {
    setError('')
    setMessage('')

    const result = await createTransaction(formData)

    // Update local data immediately after a successful save

    setProducts(previous =>
      previous.map(product =>
        product._id === result.product._id
          ? result.product
          : product
      )
    )

    setTransactions(previous => [
      result.transaction,
      ...previous
    ])

    setSummary(previous => ({
      totalTransactions: previous.totalTransactions + 1,

      totalStockIn:
        previous.totalStockIn +
        (formData.type === 'IN' ? formData.quantity : 0),

      totalStockOut:
        previous.totalStockOut +
        (formData.type === 'OUT' ? formData.quantity : 0),

      netMovement:
        previous.netMovement +
        (formData.type === 'IN'
          ? formData.quantity
          : -formData.quantity)
    }))

    setFormType(null)
    setPage(1)
    setSearch('')
    setTypeFilter('')

    setMessage(
      `${formData.type === 'IN' ? 'Stock In' : 'Stock Out'} recorded successfully.`
    )

    try {
      await refreshData()

    } catch {
      setError(
        'Transaction saved, but the latest data could not be refreshed.'
      )
    }
  }

  // Search and filter transactions

  const filteredTransactions = transactions.filter(item => {

    const term = search.trim().toLowerCase()

    const matchesSearch = [
      item.productName,
      item.sku,
      item.reference,
      item.reason
    ].some(value =>
      (value || '').toLowerCase().includes(term)
    )

    const matchesType =
      !typeFilter || item.type === typeFilter

    return matchesSearch && matchesType
  })

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredTransactions.length / ITEMS_PER_PAGE
    )
  )

  const currentPage = Math.min(page, totalPages)

  const startIndex =
    (currentPage - 1) * ITEMS_PER_PAGE

  const visibleTransactions =
    filteredTransactions.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    )

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-slate-500">

        <LoaderCircle className="animate-spin text-blue-600" />

        Loading stock information...

      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Stock Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor and manage your inventory movements
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            title="Refresh stock data"
            aria-label="Refresh stock data"
            className="rounded-lg border border-slate-300 bg-white p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw
              size={18}
              className={refreshing ? 'animate-spin' : ''}
            />

          </button>

          <button
            onClick={() => setFormType('IN')}
            disabled={!loaded || refreshing}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >

            <ArrowDownLeft size={19} />

            Stock In

          </button>

          <button
            onClick={() => setFormType('OUT')}
            disabled={!loaded || refreshing}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >

            <ArrowUpRight size={19} />

            Stock Out

          </button>

        </div>

      </div>

      {/* Messages */}

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
        >
          {message}
        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Transactions"
          value={loaded ? summary.totalTransactions.toLocaleString() : '—'}
          icon={ArrowLeftRight}
          color="bg-blue-100 text-blue-600"
          description="Recorded stock movements"
        />

        <StatCard
          title="Total Stock In"
          value={loaded ? summary.totalStockIn.toLocaleString() : '—'}
          icon={ArrowDownLeft}
          color="bg-green-100 text-green-600"
          description="Total received units"
        />

        <StatCard
          title="Total Stock Out"
          value={loaded ? summary.totalStockOut.toLocaleString() : '—'}
          icon={ArrowUpRight}
          color="bg-red-100 text-red-600"
          description="Total issued units"
        />

        <StatCard
          title="Net Movement"
          value={loaded
            ? `${summary.netMovement > 0 ? '+' : ''}${summary.netMovement.toLocaleString()}`
            : '—'}
          icon={Activity}
          color="bg-violet-100 text-violet-600"
          description="Stock received minus issued"
        />

      </div>

      {/* Transaction history */}

      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        <h2 className="text-lg font-semibold text-slate-900">
          Transaction History
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          View all recorded stock movements
        </p>

        {/* Search and filters */}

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
              placeholder="Search product, SKU, reference or reason..."
              aria-label="Search transactions"
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />

          </div>

          <select
            value={typeFilter}
            onChange={e => {
              setTypeFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filter transaction type"
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
          >

            <option value="">All Types</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>

          </select>

        </div>

        {/* Transaction table */}

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>
                <th className="p-4">Reference / Date</th>
                <th className="p-4">Product</th>
                <th className="p-4">Type</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Before</th>
                <th className="p-4">After</th>
                <th className="p-4">Reason</th>
              </tr>

            </thead>

            <tbody>

              {visibleTransactions.map(item => (
                <tr
                  key={item._id}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >

                  <td className="p-4">

                    <p
                      title={item.reference}
                      className="whitespace-nowrap font-medium text-blue-600"
                    >
                      {item.reference.slice(0, 12)}...
                    </p>

                    <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
                      {dateFormatter.format(
                        new Date(item.transactionDate)
                      )}
                    </p>

                  </td>

                  <td className="p-4">

                    <p className="font-semibold text-slate-800">
                      {item.productName}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {item.sku}
                    </p>

                  </td>

                  <td className="p-4">

                    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                      item.type === 'IN'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>

                      {item.type === 'IN'
                        ? <ArrowDownLeft size={13} />
                        : <ArrowUpRight size={13} />}

                      {item.type === 'IN'
                        ? 'Stock In'
                        : 'Stock Out'}

                    </span>

                  </td>

                  <td className={`p-4 font-semibold ${
                    item.type === 'IN'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>

                    {item.type === 'IN' ? '+' : '-'}
                    {item.quantity}

                  </td>

                  <td className="p-4 text-slate-500">
                    {item.previousQuantity}
                  </td>

                  <td className="p-4 font-semibold text-slate-900">
                    {item.newQuantity}
                  </td>

                  <td className="p-4">

                    <p className="text-slate-700">
                      {item.reason}
                    </p>

                    {item.notes && (
                      <p
                        title={item.notes}
                        className="mt-1 max-w-48 truncate text-xs text-slate-400"
                      >
                        {item.notes}
                      </p>
                    )}

                  </td>

                </tr>
              ))}

              {visibleTransactions.length === 0 && (
                <tr>

                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-500"
                  >
                    {loaded
                      ? 'No transactions found.'
                      : 'Transaction data unavailable.'}
                  </td>

                </tr>
              )}

            </tbody>

          </table>

        </div>

        {/* Pagination */}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">

          <p className="text-sm text-slate-500">

            Showing{' '}

            {filteredTransactions.length === 0
              ? 0
              : startIndex + 1}

            {' - '}

            {Math.min(
              startIndex + ITEMS_PER_PAGE,
              filteredTransactions.length
            )}

            {' of '}

            {filteredTransactions.length} transactions

          </p>

          <div className="flex items-center gap-3">

            <button
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:opacity-40"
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
              className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>

        </div>

      </div>

      {/* Stock In / Stock Out modal */}

      {formType && (
        <StockForm
          type={formType}
          products={products}
          onSave={handleSave}
          onClose={() => setFormType(null)}
        />
      )}

    </div>
  )
}

export default StockManagement
