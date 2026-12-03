import { useState } from 'react'

import {
  Sparkles,
  Search,
  LoaderCircle,
  Package,
  X,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Settings2
} from 'lucide-react'

import { searchProductsAI } from '../services/aiService.js'

const INITIAL_RESULTS = 5

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 2
})

const examples = [
  'Laptop accessories',
  'Home office equipment',
  'Document storage',
  'Printing supplies'
]

function SemanticSearch({ onSelectProduct }) {

  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchedQuery, setSearchedQuery] = useState('')

  const [expanded, setExpanded] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [visibleCount, setVisibleCount] = useState(INITIAL_RESULTS)

  const visibleResults = results.slice(0, visibleCount)

  async function handleSearch(event) {

    event.preventDefault()

    const term = query.trim()

    if (!term || loading) return

    setLoading(true)
    setError('')
    setResults([])
    setSearchedQuery('')
    setVisibleCount(INITIAL_RESULTS)

    try {

      const data = await searchProductsAI(term, 20)

      setResults(
        Array.isArray(data.products)
          ? data.products
          : []
      )

      setSearchedQuery(term)

    } catch (error) {

      setError(
        error.response?.data?.message ||
        'Smart search is temporarily unavailable. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }

  function handleClear() {

    setQuery('')
    setResults([])
    setError('')
    setSearchedQuery('')
    setShowDetails(false)
    setVisibleCount(INITIAL_RESULTS)

  }

  function handleShowMore() {

    setVisibleCount(previous =>
      Math.min(previous + INITIAL_RESULTS, results.length)
    )

  }

  return (

    <section
      aria-label="Smart product search"
      className="rounded-xl border border-slate-200 bg-white shadow-sm"
    >

      {/* Search panel heading */}

      <div className="flex items-center gap-3 p-5">

        <div className="shrink-0 rounded-xl bg-violet-100 p-3 text-violet-600">
          <Sparkles size={24} />
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">

            <h2 className="text-lg font-semibold text-slate-900">
              Smart Product Search
            </h2>

            <span className="rounded-full border border-violet-100 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
              AI-powered
            </span>

          </div>

          <p className="mt-1 text-sm text-slate-500">
            Find relevant products by describing what you need.
          </p>

        </div>

        <button
          type="button"
          onClick={() => setExpanded(previous => !previous)}
          aria-expanded={expanded}
          aria-controls="smart-product-search-content"
          aria-label={
            expanded
              ? 'Collapse smart search'
              : 'Expand smart search'
          }
          className="shrink-0 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100"
        >

          {expanded
            ? <ChevronUp size={20} />
            : <ChevronDown size={20} />}

        </button>

      </div>

      {expanded && (

        <div
          id="smart-product-search-content"
          className="border-t border-slate-100 px-5 pb-5 pt-4"
        >

          {/* Natural language search form */}

          <form
            onSubmit={handleSearch}
            className="flex flex-wrap gap-3"
          >

            <div className="relative min-w-48 flex-1">

              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Describe the products you need..."
                aria-label="Smart product search"
                maxLength={300}
                disabled={loading}
                required
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition-colors focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
              />

            </div>

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {loading ? (

                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Searching...
                </>

              ) : (

                <>
                  <Search size={18} />
                  Search
                </>

              )}

            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={loading}
              aria-label="Clear smart search"
              title="Clear search"
              className="flex items-center justify-center rounded-lg border border-slate-300 px-3 py-3 text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <X size={18} />
            </button>

          </form>

          {/* Suggested searches */}

          <div className="mt-4 flex flex-wrap items-center gap-2">

            <span className="text-xs font-medium text-slate-500">
              Try:
            </span>

            {examples.map(example => (

              <button
                key={example}
                type="button"
                disabled={loading}
                onClick={() => setQuery(example)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-50"
              >
                {example}
              </button>

            ))}

          </div>

          {/* Loading state */}

          {loading && (

            <div
              role="status"
              className="mt-5 flex items-center gap-3 rounded-lg bg-violet-50 p-4 text-sm text-violet-700"
            >

              <LoaderCircle
                size={18}
                className="shrink-0 animate-spin"
              />

              <div>

                <p className="font-medium">
                  Finding relevant products...
                </p>

                <p className="mt-1 text-xs text-violet-600">
                  The first search may take a little longer.
                </p>

              </div>

            </div>

          )}

          {/* Error state */}

          {error && (

            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>

          )}

          {/* Search results */}

          {searchedQuery && !loading && (

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>

                  <h3 className="font-semibold text-slate-900">
                    Search Results
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">

                    Showing {visibleResults.length} of {results.length} results

                    {results.length > 0 && (
                      <> · Sorted by relevance</>
                    )}

                  </p>

                </div>

                {results.length > 0 && (

                  <button
                    type="button"
                    onClick={() =>
                      setShowDetails(previous => !previous)
                    }
                    aria-pressed={showDetails}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      showDetails
                        ? 'border-violet-200 bg-violet-50 text-violet-700'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >

                    <Settings2 size={15} />

                    {showDetails
                      ? 'Hide details'
                      : 'Search details'}

                  </button>

                )}

              </div>

              <p className="text-sm text-slate-500">

                Results for: {' '}

                <span className="font-medium text-slate-700">
                  {searchedQuery}
                </span>

              </p>

              {/* Optional technical information */}

              {showDetails && results.length > 0 && (

                <div className="rounded-lg border border-violet-100 bg-violet-50 p-3 text-xs leading-relaxed text-violet-700">

                  Products are ranked using semantic embeddings
                  and cosine similarity. Similarity scores
                  describe how closely a product relates to
                  the query, not the probability of a correct result.

                </div>

              )}

              {/* Empty results */}

              {results.length === 0 && (

                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">

                  <Package
                    size={30}
                    className="mx-auto mb-3 text-slate-300"
                  />

                  <p className="text-sm font-medium text-slate-700">
                    No matching products found.
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Try describing the product in a different way.
                  </p>

                </div>

              )}

              {/* Compact ranked product cards */}

              {visibleResults.map((product, index) => (

                <article
                  key={product._id}
                  className="rounded-lg border border-slate-200 p-4 transition-colors hover:border-violet-200 hover:bg-slate-50/50"
                >

                  <div className="flex flex-wrap items-start gap-3">

                    <div className="shrink-0 rounded-lg bg-slate-100 p-2.5 text-slate-500">
                      <Package size={21} />
                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-2">

                        <h4 className="font-semibold text-slate-800">
                          {product.name}
                        </h4>

                        {showDetails && (

                          <span className="rounded bg-violet-50 px-2 py-0.5 text-xs text-violet-600">
                            Rank #{index + 1}
                          </span>

                        )}

                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        {product.sku} · {product.category}
                      </p>

                      {product.description && (

                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                          {product.description}
                        </p>

                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-3">

                        <span className="text-sm font-semibold text-slate-800">
                          {currency.format(product.price)}
                        </span>

                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          product.quantity === 0
                            ? 'bg-red-50 text-red-700'
                            : product.quantity <= product.minimum
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-green-50 text-green-700'
                        }`}>

                          {product.quantity === 0
                            ? 'Out of stock'
                            : `${product.quantity} ${product.unit || 'pcs'} available`}

                        </span>

                        {showDetails &&
                          Number.isFinite(product.similarityScore) && (

                            <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700">

                              Similarity: {product.similarityScore.toFixed(3)}

                            </span>

                          )}

                      </div>

                    </div>

                    {onSelectProduct && (

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                      >

                        View / Edit

                        <ChevronRight size={15} />

                      </button>

                    )}

                  </div>

                </article>

              ))}

              {/* Progressive result display */}

              {results.length > INITIAL_RESULTS && (

                <div className="flex flex-wrap justify-center gap-3 pt-2">

                  {visibleCount < results.length && (

                    <button
                      type="button"
                      onClick={handleShowMore}
                      className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                    >

                      Show more results

                      <ChevronDown size={16} />

                    </button>

                  )}

                  {visibleCount > INITIAL_RESULTS && (

                    <button
                      type="button"
                      onClick={() => setVisibleCount(INITIAL_RESULTS)}
                      className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >

                      Show less

                      <ChevronUp size={16} />

                    </button>

                  )}

                </div>

              )}

              {results.length > 0 && (

                <p className="pt-2 text-xs leading-relaxed text-slate-400">

                  Results are ranked by relevance.
                  Product prices and availability reflect
                  inventory data at the time of the search.

                </p>

              )}

            </div>

          )}

        </div>

      )}

    </section>

  )

}

export default SemanticSearch
