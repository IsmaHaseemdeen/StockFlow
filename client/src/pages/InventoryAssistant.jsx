import { useState, useEffect, useRef } from 'react'

import {
  Sparkles,
  Send,
  LoaderCircle,
  RotateCcw,
  Package,
  Database,
  Lightbulb,
  ShieldCheck,
  MessageSquare,
  AlertTriangle,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

import {
  askInventoryAssistant
} from '../services/assistantService.js'

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const suggestions = [

  {
    label: 'Inventory overview',
    question: 'Give me an inventory summary'
  },

  {
    label: 'Low stock products',
    question: 'Which products are low stock?'
  },

  {
    label: 'Out of stock',
    question: 'Which products are out of stock?'
  },

  {
    label: 'Restocking priorities',
    question: 'Which products need restocking?'
  },

  {
    label: 'Inventory value',
    question: 'What is the total inventory value?'
  },

  {
    label: 'Find laptop accessories',
    question: 'What accessories do we have for laptops?'
  }

]

function MetricCard({ label, value, color = 'text-slate-900' }) {

  return (

    <div className="rounded-lg border border-slate-200 bg-white p-3">

      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className={`mt-2 wrap-break-word text-lg font-semibold ${color}`}>
        {value}
      </p>

    </div>

  )

}

function InventoryMetrics({ metrics, intent }) {

  if (!metrics) return null

  if (intent === 'inventory_value') {

    return (

      <MetricCard
        label="Inventory value at cost"
        value={currency.format(metrics.inventoryValue)}
      />

    )

  }

  if (
    intent === 'restocking' ||
    intent === 'low_stock' ||
    intent === 'out_of_stock'
  ) {

    return (

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <MetricCard
          label="Out of stock"
          value={metrics.outOfStockCount}
          color="text-red-600"
        />

        <MetricCard
          label="Low stock"
          value={metrics.lowStockCount}
          color="text-amber-600"
        />

        <MetricCard
          label="Require attention"
          value={metrics.restockCount}
          color="text-violet-600"
        />

      </div>

    )

  }

  return (

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

      <MetricCard
        label="Total products"
        value={metrics.totalProducts}
      />

      <MetricCard
        label="Healthy stock"
        value={metrics.inStockCount}
        color="text-green-600"
      />

      <MetricCard
        label="Low stock"
        value={metrics.lowStockCount}
        color="text-amber-600"
      />

      <MetricCard
        label="Out of stock"
        value={metrics.outOfStockCount}
        color="text-red-600"
      />

      <MetricCard
        label="Require attention"
        value={metrics.restockCount}
        color="text-violet-600"
      />

      <MetricCard
        label="Inventory value at cost"
        value={currency.format(metrics.inventoryValue)}
      />

    </div>

  )

}

function ProductResults({ products, totalMatches, intent }) {

  const [expanded, setExpanded] = useState(false)

  if (!Array.isArray(products) || products.length === 0) {
    return null
  }

  const visibleProducts = expanded
    ? products
    : products.slice(0, 4)

  const isProductSearch = intent === 'product_search'

  const showRefill = [
    'restocking',
    'low_stock',
    'out_of_stock',
    'inventory_summary'
  ].includes(intent)

  return (

    <div className="space-y-3">

      <div>

        <h4 className="text-sm font-semibold text-slate-800">

          {isProductSearch
            ? 'Related products'
            : 'Priority products'}

        </h4>

        <p className="mt-1 text-xs text-slate-500">

          Showing {visibleProducts.length} of {totalMatches} {isProductSearch ? 'candidates' : 'matching products'}

          {totalMatches > products.length && (
            <> · Preview limited to {products.length} records</>
          )}

        </p>

      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">

        <table className="w-full text-left text-xs">

          <thead className="bg-slate-50 text-slate-500">

            <tr>

              <th className="p-3">Product</th>

              <th className="p-3">Stock</th>

              {showRefill && (
                <th className="p-3">Minimum</th>
              )}

              {showRefill && (
                <th className="p-3">Suggested refill</th>
              )}

              {isProductSearch && (
                <th className="p-3">Selling price</th>
              )}

              <th className="p-3">Status</th>

            </tr>

          </thead>

          <tbody>

            {visibleProducts.map(product => (

              <tr
                key={product.id}
                className="border-t border-slate-100"
              >

                <td className="min-w-40 p-3">

                  <p className="font-medium text-slate-800">
                    {product.name}
                  </p>

                  <p className="mt-1 text-slate-400">
                    {product.sku} · {product.category}
                  </p>

                </td>

                <td className="whitespace-nowrap p-3 text-slate-700">

                  {product.quantity} {product.unit}

                </td>

                {showRefill && (

                  <td className="p-3 text-slate-700">
                    {product.minimum}
                  </td>

                )}

                {showRefill && (

                  <td className="p-3 font-medium text-violet-700">
                    {product.suggestedRestockQuantity}
                  </td>

                )}

                {isProductSearch && (

                  <td className="whitespace-nowrap p-3 font-medium text-slate-700">
                    {currency.format(product.price)}
                  </td>

                )}

                <td className="p-3">

                  <span className={`whitespace-nowrap rounded-full px-2 py-1 font-medium ${
                    product.stockStatus === 'Out of Stock'
                      ? 'bg-red-100 text-red-700'
                      : product.stockStatus === 'Low Stock'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-green-100 text-green-700'
                  }`}>

                    {product.stockStatus}

                  </span>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {products.length > 4 && (

        <button
          type="button"
          onClick={() => setExpanded(previous => !previous)}
          aria-expanded={expanded}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >

          {expanded ? (

            <>
              Show less
              <ChevronUp size={15} />
            </>

          ) : (

            <>
              Show more products
              <ChevronDown size={15} />
            </>

          )}

        </button>

      )}

      {showRefill && (

        <p className="text-xs leading-relaxed text-slate-500">

          Suggested refill quantities bring stock above the
          configured minimum. Review demand, supplier lead
          times and outstanding orders before purchasing.

        </p>

      )}

    </div>

  )

}

function AssistantResponse({ response }) {

  const supportedRecommendation = [
    'ai_selected',
    'fallback'
  ].includes(response.generationStatus)

  return (

    <div className="min-w-0 flex-1 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

      <div className="flex items-center gap-2">

        <ShieldCheck
          size={17}
          className="text-green-600"
        />

        <span className="text-xs font-medium text-green-700">
          Inventory data
        </span>

      </div>

      <p className="text-sm font-medium leading-relaxed text-slate-800">
        {response.summary}
      </p>

      <InventoryMetrics
        metrics={response.metrics}
        intent={response.intent}
      />

      <ProductResults
        products={response.products}
        totalMatches={response.totalMatches}
        intent={response.intent}
      />

      {supportedRecommendation && response.answer && (

        <div className="flex items-start gap-3 rounded-lg border border-violet-100 bg-violet-50 p-3">

          <Lightbulb
            size={19}
            className="mt-0.5 shrink-0 text-violet-600"
          />

          <div>

            <h4 className="text-xs font-semibold text-violet-800">
              Recommendation
            </h4>

            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {response.answer}
            </p>

            <p className="mt-2 text-xs text-violet-500">

              {response.generationStatus === 'ai_selected'
                ? 'AI-selected recommendation'
                : 'Standard inventory recommendation'}

            </p>

          </div>

        </div>

      )}

      {!supportedRecommendation && response.answer && (

        <p className="text-xs text-amber-700">
          Unvalidated recommendation hidden.
        </p>

      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200 pt-3 text-xs text-slate-500">

        <span className="flex items-center gap-1.5">

          <Database size={13} />

          Source: {response.source || 'Inventory records'}

        </span>

        {response.generatedAt && (

          <span>

            Retrieved: {new Date(
              response.generatedAt
            ).toLocaleTimeString('en-LK')}

          </span>

        )}

      </div>

    </div>

  )

}

function InventoryAssistant() {

  const [question, setQuestion] = useState('')

  const [messages, setMessages] = useState([])

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState('')

  const messageId = useRef(0)

  const endRef = useRef(null)

  useEffect(() => {

    endRef.current?.scrollIntoView?.({
      behavior: 'smooth',
      block: 'nearest'
    })

  }, [messages, loading])

  async function handleSubmit(event) {

    event.preventDefault()

    const text = question.trim()

    if (!text || loading) return

    setError('')
    setQuestion('')
    setLoading(true)

    setMessages(previous => [

      ...previous,

      {
        id: ++messageId.current,
        role: 'user',
        text
      }

    ])

    try {

      const response =
        await askInventoryAssistant(text)

      setMessages(previous => [

        ...previous,

        {
          id: ++messageId.current,
          role: 'assistant',
          response
        }

      ])

    } catch (error) {

      setError(
        error.response?.data?.message ||
        'Unable to retrieve inventory information. Please try again.'
      )

      setQuestion(text)

    } finally {

      setLoading(false)

    }

  }

  function handleReset() {

    if (loading) return

    setMessages([])
    setQuestion('')
    setError('')

  }

  return (

    <div className="space-y-6">

      {/* Page heading */}

      <div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Inventory Assistant
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Get answers and actionable insights from your inventory.
        </p>

      </div>

      {/* Assistant workspace */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* Workspace header */}

        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-5">

          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">

            <Sparkles size={24} />

          </div>

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-2">

              <h2 className="font-semibold text-slate-900">
                StockFlow Assistant
              </h2>

              <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
                AI-powered
              </span>

            </div>

            <p className="mt-1 text-xs text-slate-500">
              Inventory insights · Read-only access
            </p>

          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={loading || messages.length === 0}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >

            <RotateCcw size={15} />

            New conversation

          </button>

        </div>

        {/* Conversation area */}

        <div
          role="region"
          aria-label="Assistant conversation"
          className="min-h-80 max-h-[65vh] space-y-6 overflow-y-auto p-5"
        >

          {messages.length === 0 && (

            <div className="mx-auto flex max-w-xl flex-col items-center py-10 text-center">

              <div className="mb-4 rounded-2xl bg-violet-50 p-5 text-violet-600">

                <MessageSquare size={34} />

              </div>

              <h3 className="text-xl font-semibold text-slate-800">
                How can I help with your inventory?
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-500">

                Ask about stock availability, inventory value,
                restocking priorities or product discovery.

              </p>

              <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">

                {suggestions.map(item => (

                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setQuestion(item.question)}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-left text-sm text-slate-600 transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                  >

                    <Package
                      size={17}
                      className="shrink-0 text-violet-500"
                    />

                    {item.label}

                  </button>

                ))}

              </div>

            </div>

          )}

          {/* Conversation messages */}

          {messages.map(message => (

            message.role === 'user' ? (

              <div
                key={message.id}
                className="flex justify-end"
              >

                <div className="max-w-[85%] wrap-break-word rounded-xl rounded-tr-sm bg-violet-600 px-4 py-3 text-sm text-white">

                  {message.text}

                </div>

              </div>

            ) : (

              <div
                key={message.id}
                className="flex items-start gap-3"
              >

                <div className="hidden shrink-0 rounded-lg bg-violet-100 p-2 text-violet-600 sm:block">

                  <Sparkles size={19} />

                </div>

                <AssistantResponse
                  response={message.response}
                />

              </div>

            )

          ))}

          {/* Processing state */}

          {loading && (

            <div
              role="status"
              className="flex items-center gap-3 rounded-lg bg-violet-50 p-4 text-sm text-violet-700"
            >

              <LoaderCircle
                size={19}
                className="shrink-0 animate-spin"
              />

              <div>

                <p className="font-medium">
                  Reviewing your inventory...
                </p>

                <p className="mt-1 text-xs text-violet-500">
                  Retrieving records and preparing insights.
                </p>

              </div>

            </div>

          )}

          {/* Error state */}

          {error && (

            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700"
            >

              <AlertTriangle
                size={18}
                className="shrink-0"
              />

              {error}

            </div>

          )}

          <div ref={endRef} />

        </div>

        {/* Question input */}

        <div className="space-y-3 border-t border-slate-200 p-5">

          {messages.length > 0 && (

            <div className="flex flex-wrap gap-2">

              {suggestions.slice(0, 5).map(item => (

                <button
                  key={item.label}
                  type="button"
                  disabled={loading}
                  onClick={() => setQuestion(item.question)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-50"
                >

                  {item.label}

                </button>

              ))}

            </div>

          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3"
          >

            <input
              type="text"
              value={question}
              onChange={event => setQuestion(event.target.value)}
              placeholder="Ask about your inventory..."
              aria-label="Inventory question"
              maxLength={500}
              disabled={loading}
              required
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
            />

            <button
              type="submit"
              aria-label="Send question"
              disabled={loading || !question.trim()}
              className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
            >

              {loading ? (

                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />

              ) : (

                <Send size={19} />

              )}

              <span className="hidden sm:inline">
                Send
              </span>

            </button>

          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">

            <span>
              Read-only assistant. Review recommendations before acting.
            </span>

            <span>
              {question.length}/500
            </span>

          </div>

        </div>

      </section>

    </div>

  )

}

export default InventoryAssistant
