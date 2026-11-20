
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

import { ArrowLeftRight } from 'lucide-react'

function StockChart({ data = [] }) {

  const totalIn = data.reduce(
    (sum, item) => sum + item.stockIn,
    0
  )

  const totalOut = data.reduce(
    (sum, item) => sum + item.stockOut,
    0
  )

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      {/* Heading */}

      <div className="flex items-center gap-2">

        <ArrowLeftRight
          size={20}
          className="text-blue-600"
        />

        <h2 className="text-lg font-semibold text-slate-900">
          Stock Movement
        </h2>

      </div>

      <p className="mt-1 text-sm text-slate-500">
        Inventory received and issued over the last six months
      </p>

      {/* Movement totals */}

      <div className="my-5 grid grid-cols-2 gap-3">

        <div className="rounded-lg bg-green-50 p-3">

          <p className="text-xs text-green-700">
            Stock In
          </p>

          <p className="mt-1 text-xl font-bold text-green-700">
            {totalIn.toLocaleString()}
          </p>

        </div>

        <div className="rounded-lg bg-red-50 p-3">

          <p className="text-xs text-red-700">
            Stock Out
          </p>

          <p className="mt-1 text-xl font-bold text-red-700">
            {totalOut.toLocaleString()}
          </p>

        </div>

      </div>

      {/* Dynamic bar chart */}

      <ResponsiveContainer width="100%" height={260}>

        <BarChart
          data={data}
          barGap={4}
          margin={{
            top: 10,
            right: 5,
            left: -15,
            bottom: 5
          }}
        >

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 12,
              fill: '#64748b'
            }}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            tick={{
              fontSize: 12,
              fill: '#64748b'
            }}
          />

          <Tooltip
            cursor={{ fill: '#f1f5f9' }}
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #e2e8f0'
            }}
          />

          <Legend />

          <Bar
            dataKey="stockIn"
            name="Stock In"
            fill="#16a34a"
            radius={[5, 5, 0, 0]}
            maxBarSize={28}
          />

          <Bar
            dataKey="stockOut"
            name="Stock Out"
            fill="#ef4444"
            radius={[5, 5, 0, 0]}
            maxBarSize={28}
          />

        </BarChart>

      </ResponsiveContainer>

    </div>
  )
}

export default StockChart
