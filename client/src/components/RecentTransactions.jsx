
import {
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight
} from 'lucide-react'

import { Link } from 'react-router-dom'

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Colombo'
})

function RecentTransactions({ transactions = [] }) {

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      {/* Heading */}

      <div className="flex items-center gap-2">

        <Clock
          size={21}
          className="text-blue-600"
        />

        <h2 className="text-lg font-semibold text-slate-900">
          Recent Transactions
        </h2>

      </div>

      <p className="mt-1 text-sm text-slate-500">
        Latest recorded inventory movements
      </p>

      {/* Transaction list */}

      <div className="mt-5 divide-y divide-slate-100">

        {transactions.map(transaction => {

          const isStockIn = transaction.type === 'IN'

          return (
            <div
              key={transaction._id}
              className="flex items-center gap-3 py-4"
            >

              <div className={`shrink-0 rounded-lg p-2.5 ${
                isStockIn
                  ? 'bg-green-100 text-green-600'
                  : 'bg-red-100 text-red-600'
              }`}>

                {isStockIn
                  ? <ArrowDownLeft size={18} />
                  : <ArrowUpRight size={18} />}

              </div>

              <div className="min-w-0 flex-1">

                <p
                  title={transaction.productName}
                  className="truncate text-sm font-semibold text-slate-800"
                >
                  {transaction.productName}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {transaction.reason}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {dateFormatter.format(
                    new Date(transaction.transactionDate)
                  )}
                </p>

              </div>

              <div className="shrink-0 text-right">

                <p className={`text-sm font-bold ${
                  isStockIn
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}>

                  {isStockIn ? '+' : '-'}
                  {transaction.quantity}

                </p>

                <p className="mt-1 text-xs text-slate-500">
                  units
                </p>

              </div>

            </div>
          )
        })}

        {transactions.length === 0 && (
          <div className="py-8 text-center text-sm text-slate-500">
            No stock transactions recorded yet.
          </div>
        )}

      </div>

      {/* Footer */}

      <div className="mt-3 border-t border-slate-100 pt-4">

        <Link
          to="/stock"
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >

          View all transactions

          <ArrowRight size={16} />

        </Link>

      </div>

    </div>
  )
}

export default RecentTransactions
