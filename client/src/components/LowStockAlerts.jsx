
import { AlertTriangle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function LowStockAlerts({ products = [] }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      {/* Card Heading */}

      <div className="mb-4 flex items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <AlertTriangle
            size={22}
            className="text-amber-500"
          />

          <h2 className="text-lg font-semibold text-slate-900">
            Stock Alerts
          </h2>

        </div>

        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
          {products.length} shown
        </span>

      </div>

      <p className="mb-4 text-sm text-slate-500">
        Products requiring immediate attention
      </p>

      {/* Scrollable Alerts */}

      <div className="max-h-80 space-y-3 overflow-y-auto pr-2">

        {products.map(product => (
          <div
            key={product._id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3 transition-colors hover:bg-slate-50"
          >

            <div className="min-w-0">

              <p className="text-sm font-medium text-slate-800">
                {product.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {product.quantity} remaining | Minimum: {product.minimum}
              </p>

            </div>

            <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
              product.quantity === 0
                ? 'bg-red-100 text-red-700'
                : 'bg-amber-100 text-amber-700'
            }`}>

              {product.quantity === 0
                ? 'Out of Stock'
                : 'Low Stock'}

            </span>

          </div>
        ))}

        {products.length === 0 && (
          <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
            All products have sufficient stock.
          </div>
        )}

      </div>

      {/* Footer Link */}

      <div className="mt-4 border-t border-slate-100 pt-4">

        <Link
          to="/products"
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          View all products
          <ArrowRight size={16} />
        </Link>

      </div>

    </div>
  )
}

export default LowStockAlerts
