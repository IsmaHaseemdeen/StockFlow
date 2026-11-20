
import { useState, useEffect } from 'react'

import {
  Tags,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  LoaderCircle
} from 'lucide-react'

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../services/categoryService.js'

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 0
})

function Categories() {
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  const [form, setForm] = useState({
    name: '',
    description: ''
  })

  useEffect(() => {
    let active = true

    getCategories()
      .then(data => {
        if (active) setCategories(data)
      })
      .catch(() => {
        if (active) {
          setError('Unable to load categories.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(
      search.trim().toLowerCase()
    )
  )

  function openForm(category = null) {
    setEditing(category)

    setForm({
      name: category?.name || '',
      description: category?.description || ''
    })

    setFormError('')
    setShowForm(true)
  }

  async function handleSave(e) {
    e.preventDefault()

    if (!form.name.trim()) {
      setFormError('Category name is required.')
      return
    }

    setSaving(true)
    setFormError('')
    setError('')
    setMessage('')

    try {
      if (editing) {
        await updateCategory(editing._id, form)
      } else {
        await createCategory(form)
      }

      setShowForm(false)
      setMessage(
        editing
          ? 'Category updated successfully.'
          : 'Category created successfully.'
      )

      try {
        setCategories(await getCategories())
      } catch {
        setError('Saved, but unable to refresh categories.')
      }

    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        'Unable to save category.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(category) {
    setError('')
    setMessage('')

    if (category.productCount > 0) {
      setError(
        'Cannot delete a category containing products.'
      )
      return
    }

    if (!window.confirm(`Delete ${category.name}?`)) {
      return
    }

    try {
      await deleteCategory(category._id)

      setCategories(previous =>
        previous.filter(item => item._id !== category._id)
      )

      setMessage('Category deleted successfully.')

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to delete category.'
      )
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-slate-500">
        <LoaderCircle className="animate-spin text-blue-600" />
        Loading categories...
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Categories
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Organize and manage your inventory categories
          </p>
        </div>

        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Category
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

      {/* Category summary */}

      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="rounded-xl bg-blue-100 p-4 text-blue-600">
          <Tags size={26} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Total Categories
          </p>

          <h2 className="text-2xl font-bold">
            {categories.length}
          </h2>
        </div>

      </div>

      {/* Search */}

      <div className="relative max-w-md">

        <Search
          size={18}
          className="absolute left-3 top-3.5 text-slate-400"
        />

        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search categories..."
          aria-label="Search categories"
          className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
        />

      </div>

      {/* Category cards */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">

        {filteredCategories.map(category => (
          <div
            key={category._id}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >

            <div className="flex items-center justify-between">

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Tags size={24} />
              </div>

              <div className="flex gap-2">

                <button
                  onClick={() => openForm(category)}
                  title="Edit category"
                  aria-label={`Edit ${category.name}`}
                  className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                >
                  <Pencil size={16} />
                </button>

                <button
                  onClick={() => handleDelete(category)}
                  title="Delete category"
                  aria-label={`Delete ${category.name}`}
                  className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                >
                  <Trash2 size={16} />
                </button>

              </div>

            </div>

            <h2 className="mt-4 text-lg font-semibold">
              {category.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {category.description || 'No description'}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">

              <div className="rounded-lg bg-slate-50 p-3">

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Package size={15} />
                  Products
                </div>

                <p className="mt-2 text-xl font-bold">
                  {category.productCount}
                </p>

              </div>

              <div className="rounded-lg bg-slate-50 p-3">

                <p className="text-xs text-slate-500">
                  Stock Units
                </p>

                <p className="mt-2 text-xl font-bold">
                  {category.totalUnits.toLocaleString()}
                </p>

              </div>

            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">

              <p className="text-xs text-slate-500">
                Inventory Value
              </p>

              <p className="mt-1 wrap-break-word text-lg font-semibold text-green-600">
                {currency.format(category.inventoryValue)}
              </p>

            </div>

          </div>
        ))}

      </div>

      {filteredCategories.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No categories found.
        </div>
      )}

      {/* Add/Edit category modal */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-form-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >

            <div className="mb-6 flex items-center justify-between">

              <h2 id="category-form-title" className="text-xl font-bold">
                {editing ? 'Edit Category' : 'Add Category'}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={22} className="text-slate-500" />
              </button>

            </div>

            <form onSubmit={handleSave} className="space-y-4">

              <label className="block">

                <span className="mb-2 block text-sm font-medium">
                  Category Name
                </span>

                <input
                  value={form.name}
                  onChange={e => setForm({
                    ...form,
                    name: e.target.value
                  })}
                  placeholder="Enter category name"
                  maxLength={80}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                />

              </label>

              <label className="block">

                <span className="mb-2 block text-sm font-medium">
                  Description
                </span>

                <textarea
                  value={form.description}
                  onChange={e => setForm({
                    ...form,
                    description: e.target.value
                  })}
                  rows={4}
                  placeholder="Enter category description"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                />

              </label>

              {formError && (
                <p role="alert" className="text-sm text-red-600">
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
                      ? 'Update Category'
                      : 'Save Category'}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  )
}

export default Categories
