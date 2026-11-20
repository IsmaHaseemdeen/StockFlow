
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

const COLORS = [
  '#2563eb',
  '#14b8a6',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#64748b',
  '#84cc16'
]

function CategoryChart({ data = [] }) {

  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  )

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold text-slate-900">
        Inventory by Category
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Distribution of registered products
      </p>

      {/* Donut Chart */}

      <div className="relative mt-4">

        <ResponsiveContainer width="100%" height={220}>

          <PieChart>

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={3}
            >

              {data.map((item, index) => (
                <Cell
                  key={item.name}
                  fill={COLORS[index % COLORS.length]}
                  stroke="none"
                />
              ))}

            </Pie>

            <Tooltip />

          </PieChart>

        </ResponsiveContainer>

        {/* Dynamic Total */}

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

          <span className="text-3xl font-bold text-slate-900">
            {total.toLocaleString()}
          </span>

          <span className="mt-1 text-xs text-slate-500">
            Total Products
          </span>

        </div>

      </div>

      {/* Category Breakdown */}

      <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">

        {data.map((item, index) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-2"
          >

            <div className="flex min-w-0 items-center gap-2">

              <span
                className="h-3 w-3 shrink-0 rounded-sm"
                style={{
                  backgroundColor:
                    COLORS[index % COLORS.length]
                }}
              />

              <span className="text-xs text-slate-600">
                {item.name}
              </span>

            </div>

            <span className="text-xs font-semibold text-slate-900">
              {item.value}
            </span>

          </div>
        ))}

      </div>

      {total === 0 && (
        <p className="mt-4 text-center text-sm text-slate-500">
          No inventory data available.
        </p>
      )}

    </div>
  )
}

export default CategoryChart
