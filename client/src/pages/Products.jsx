import { useState, useEffect } from 'react'

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  AlertTriangle,
  Boxes,
  Wallet,
  ChevronLeft,
  ChevronRight,
  LoaderCircle
} from 'lucide-react'

import StatCard from '../components/StatCard'
import ProductForm from '../components/ProductForm'
import SemanticSearch from '../components/SemanticSearch.jsx'

import { getCategories } from '../services/categoryService.js'

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../services/productService.js'

const ITEMS_PER_PAGE = 10

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 2
})

function formatCompactCurrency(value) {
  return 'LKR ' + new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2
  }).format(value)
}

// Calculate product stock status

function getStatus(product) {
  if (product.quantity === 0) {
    return {
      text: 'Out of Stock',
      style: 'bg-red-100 text-red-700'
    }
  }

  if (product.quantity <= product.minimum) {
    return {
      text: 'Low Stock',
      style: 'bg-amber-100 text-amber-700'
    }
  }

  return {
    text: 'In Stock',
    style: 'bg-green-100 text-green-700'
  }
}

function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [stockFilter, setStockFilter] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [page, setPage] = useState(1)
  const [deletingId, setDeletingId] = useState(null)

  // Load products and categories from MongoDB

  useEffect(() => {
    let active = true

    Promise.all([
      getProducts(),
      getCategories()
    ])
      .then(([productsData, categoriesData]) => {
        if (active) {
          setProducts(productsData)
          setCategories(categoriesData)
        }
      })
      .catch(error => {
        if (active) {
          setError(
            error.response?.data?.message ||
            'Unable to load inventory data.'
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

  // Search and filter products

  const filteredProducts = products.filter(product => {
    const term = search.trim().toLowerCase()

    const matchesSearch =
      product.name.toLowerCase().includes(term) ||
      product.sku.toLowerCase().includes(term)

    const matchesCategory =
      !category || product.category === category

    const matchesStock =
      !stockFilter ||
      getStatus(product).text === stockFilter

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStock
    )
  })

  // Dynamic statistics

  const lowStockCount = products.filter(
    product =>
      product.quantity > 0 &&
      product.quantity <= product.minimum
  ).length

  const outOfStockCount = products.filter(
    product => product.quantity === 0
  ).length

  const inventoryValue = products.reduce(
    (total, product) =>
      total + product.costPrice * product.quantity,
    0
  )

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredProducts.length / ITEMS_PER_PAGE
    )
  )

  const currentPage = Math.min(page, totalPages)

  const startIndex =
    (currentPage - 1) * ITEMS_PER_PAGE

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  )

  // Open add product form

  function handleAdd() {
    setEditingProduct(null)
    setShowForm(true)
  }

  // Open edit product form

  function handleEdit(product) {
    setEditingProduct(product)
    setShowForm(true)
  }

  // Create or update a product

  async function handleSave(formData) {
    setError('')
    setMessage('')

    if (editingProduct) {
      const updated = await updateProduct(
        editingProduct._id,
        formData
      )

      setProducts(previous =>
        previous.map(product =>
          product._id === updated._id
            ? updated
            : product
        )
      )

      setMessage('Product updated successfully.')

    } else {
      const created = await createProduct(formData)

      setProducts(previous => [
        created,
        ...previous
      ])

      setPage(1)

      setSearch('')
      setCategory('')
      setStockFilter('')

      setMessage('Product added successfully.')
    }

    setShowForm(false)
    setEditingProduct(null)
  }

  // Delete a product

  async function handleDelete(product) {
    if (deletingId) return

    if (product.quantity > 0) {
      setMessage('')
      setError(
        'Cannot delete a product with remaining stock.'
      )
      return
    }

    if (!window.confirm(`Delete ${product.name}?`)) {
      return
    }

    setError('')
    setMessage('')
    setDeletingId(product._id)

    try {
      await deleteProduct(product._id)

      setProducts(previous =>
        previous.filter(
          item => item._id !== product._id
        )
      )

      setPage(currentPage)

      setMessage('Product deleted successfully.')

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Failed to delete product.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  // Loading screen

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-slate-500">

        <LoaderCircle className="animate-spin text-blue-600" />

        Loading inventory...

      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Products
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your inventory products
          </p>

        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Product
        </button>

      </div>

      {/* Error message */}

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Success message */}

      {message && (
        <div
          role="status"
          className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
        >
          {message}
        </div>
      )}

      {/* Statistics cards */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Products"
          value={products.length}
          icon={Package}
          color="bg-blue-100 text-blue-600"
          description="Registered products"
        />

        <StatCard
          title="Low Stock"
          value={lowStockCount}
          icon={AlertTriangle}
          color="bg-amber-100 text-amber-600"
          description="Requires restocking"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStockCount}
          icon={Boxes}
          color="bg-red-100 text-red-600"
          description="Unavailable products"
        />

        <StatCard
          title="Inventory Value"
          value={formatCompactCurrency(inventoryValue)}
          icon={Wallet}
          color="bg-green-100 text-green-600"
          description={currency.format(inventoryValue)}
        />

      </div>

      {/* AI Semantic Product Search */}

      <SemanticSearch onSelectProduct={handleEdit} />

      {/* Products table container */}

      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        {/* Search and filters */}

        <div className="mb-6 flex flex-wrap items-center gap-4">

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
              placeholder="Search products or SKU..."
              aria-label="Search products"
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />

          </div>

          {/* Dynamic category filter */}

          <select
            value={category}
            onChange={e => {
              setCategory(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
          >

            <option value="">
              All Categories
            </option>

            {categories.map(item => (
              <option
                key={item._id}
                value={item.name}
              >
                {item.name}
              </option>
            ))}

          </select>

          {/* Stock filter */}

          <select
            value={stockFilter}
            onChange={e => {
              setStockFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by stock status"
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
          >

            <option value="">
              All Statuses
            </option>

            <option value="In Stock">
              In Stock
            </option>

            <option value="Low Stock">
              Low Stock
            </option>

            <option value="Out of Stock">
              Out of Stock
            </option>

          </select>

        </div>

        {/* Products table */}

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Cost Price</th>
                <th className="p-4">Selling Price</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>

            </thead>

            <tbody>

              {paginatedProducts.map(product => {
                const status = getStatus(product)

                return (
                  <tr
                    key={product._id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    {/* Product name and SKU */}

                    <td className="p-4">

                      <p className="font-semibold text-slate-800">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {product.sku}
                      </p>

                    </td>

                    {/* Category */}

                    <td className="p-4">
                      {product.category}
                    </td>

                    {/* Cost price */}

                    <td className="whitespace-nowrap p-4">
                      {currency.format(product.costPrice)}
                    </td>

                    {/* Selling price */}

                    <td className="whitespace-nowrap p-4">
                      {currency.format(product.price)}
                    </td>

                    {/* Stock quantity */}

                    <td className="p-4">
                      {product.quantity}
                    </td>

                    {/* Stock status */}

                    <td className="p-4">

                      <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${status.style}`}>

                        {status.text}

                      </span>

                    </td>

                    {/* Edit and delete buttons */}

                    <td className="p-4">

                      <div className="flex gap-2">

                        <button
                          onClick={() => handleEdit(product)}
                          disabled={Boolean(deletingId)}
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 disabled:opacity-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(product)}
                          disabled={Boolean(deletingId)}
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          {deletingId === product._id
                            ? <LoaderCircle size={16} className="animate-spin" />
                            : <Trash2 size={16} />}
                        </button>

                      </div>

                    </td>

                  </tr>
                )
              })}

              {paginatedProducts.length === 0 && (
                <tr>

                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-500"
                  >
                    {error
                      ? 'Inventory data could not be loaded.'
                      : 'No products found.'}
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

            {filteredProducts.length === 0
              ? 0
              : startIndex + 1}

            {' - '}

            {Math.min(
              startIndex + ITEMS_PER_PAGE,
              filteredProducts.length
            )}

            {' of '}

            {filteredProducts.length} products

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

      {/* Add/Edit Product modal */}

      {showForm && (
        <ProductForm
          product={editingProduct}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

    </div>
  )
}

export default Products
