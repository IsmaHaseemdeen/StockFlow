
import { useState, useEffect } from 'react'

import {
  TrendingUp,
  Truck,
  Wallet,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Package,
  LoaderCircle,
  BarChart3
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

import StatCard from '../components/StatCard'
import StockChart from '../components/StockChart'

import { getProducts } from '../services/productService.js'
import { getOrders } from '../services/orderService.js'
import { getTransactions } from '../services/stockService.js'
import { getDashboard } from '../services/dashboardService.js'

import { exportCSV } from '../utils/exportCSV.js'

const currency = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 2
})

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2
})

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Colombo'
})

const monthFormatter = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  timeZone: 'Asia/Colombo'
})

const monthKeyFormatter = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric',
  month: '2-digit',
  timeZone: 'Asia/Colombo'
})

function getMonthKey(date) {
  const parts = monthKeyFormatter.formatToParts(
    new Date(date)
  )

  const year = parts.find(
    item => item.type === 'year'
  ).value

  const month = parts.find(
    item => item.type === 'month'
  ).value

  return `${year}-${month}`
}

function compactMoney(value) {
  return `LKR ${compact.format(value)}`
}

function Reports() {

  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [transactions, setTransactions] = useState([])
  const [dashboard, setDashboard] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    let active = true

    Promise.all([
      getProducts(),
      getOrders(),
      getTransactions(),
      getDashboard()
    ])
      .then(([
        productData,
        orderData,
        transactionData,
        dashboardData
      ]) => {

        if (active) {
          setProducts(productData)
          setOrders(orderData)
          setTransactions(transactionData)
          setDashboard(dashboardData)
        }

      })
      .catch(() => {

        if (active) {
          setError('Unable to load reports.')
        }

      })
      .finally(() => {

        if (active) setLoading(false)

      })

    return () => {
      active = false
    }

  }, [])

  // Completed sales and purchase orders

  const completedSales = orders.filter(
    order =>
      order.type === 'SALE' &&
      order.status === 'Completed'
  )

  const completedPurchases = orders.filter(
    order =>
      order.type === 'PURCHASE' &&
      order.status === 'Completed'
  )

  const totalSales = completedSales.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  )

  const totalPurchases = completedPurchases.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  )

  const inventoryValue = products.reduce(
    (sum, product) =>
      sum + product.quantity * product.costPrice,
    0
  )

  // Monthly sales and purchase performance

  const monthlyData = new Map()

  const [year, month] = getMonthKey(new Date())
    .split('-')
    .map(Number)

  for (let i = 5; i >= 0; i--) {

    const date = new Date(
      Date.UTC(year, month - 1 - i, 1, 12)
    )

    monthlyData.set(
      getMonthKey(date),
      {
        month: monthFormatter.format(date),
        sales: 0,
        purchases: 0
      }
    )
  }

  orders.forEach(order => {

    if (
      order.status !== 'Completed' ||
      !order.completedAt
    ) return

    const key = getMonthKey(order.completedAt)

    const record = monthlyData.get(key)

    if (!record) return

    if (order.type === 'SALE') {
      record.sales += order.totalAmount
    } else {
      record.purchases += order.totalAmount
    }

  })

  const financialData = Array.from(
    monthlyData.values()
  )

  // Order status distribution

  const statusData = [
    {
      name: 'Completed',
      value: orders.filter(
        order => order.status === 'Completed'
      ).length,
      color: '#16a34a'
    },
    {
      name: 'Pending',
      value: orders.filter(
        order => order.status === 'Pending'
      ).length,
      color: '#f59e0b'
    },
    {
      name: 'Cancelled',
      value: orders.filter(
        order => order.status === 'Cancelled'
      ).length,
      color: '#ef4444'
    }
  ]

  // Best-selling products

  const salesByProduct = new Map()

  completedSales.forEach(order => {

    order.items.forEach(item => {

      const key = String(item.product)

      const record = salesByProduct.get(key) || {
        productName: item.productName,
        sku: item.sku,
        quantity: 0,
        revenue: 0
      }

      record.quantity += item.quantity
      record.revenue += item.subtotal

      salesByProduct.set(key, record)

    })

  })

  const topProducts = Array.from(
    salesByProduct.values()
  )
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)

  // Inventory report download

  function downloadInventory() {

    exportCSV(
      'stockflow-inventory-report.csv',

      [
        'SKU',
        'Product',
        'Category',
        'Supplier',
        'Cost Price (LKR)',
        'Selling Price (LKR)',
        'Quantity',
        'Minimum Stock',
        'Inventory Value (LKR)',
        'Status'
      ],

      products.map(product => [

        product.sku,
        product.name,
        product.category,
        product.supplier,
        product.costPrice,
        product.price,
        product.quantity,
        product.minimum,

        (
          product.costPrice * product.quantity
        ).toFixed(2),

        product.quantity === 0
          ? 'Out of Stock'
          : product.quantity <= product.minimum
            ? 'Low Stock'
            : 'In Stock'

      ])
    )
  }

  // Order report download

  function downloadOrders() {

    exportCSV(
      'stockflow-orders-report.csv',

      [
        'Order Number',
        'Order Type',
        'Supplier / Customer',
        'Order Date',
        'Product Count',
        'Total Amount (LKR)',
        'Status'
      ],

      orders.map(order => [

        order.orderNumber,
        order.type,
        order.supplierName || order.customerName,

        dateFormatter.format(
          new Date(order.orderDate)
        ),

        order.items.length,
        order.totalAmount,
        order.status

      ])
    )
  }

  // Stock transaction report download

  function downloadTransactions() {

    exportCSV(
      'stockflow-stock-movements.csv',

      [
        'Reference',
        'Product',
        'SKU',
        'Type',
        'Quantity',
        'Previous Stock',
        'New Stock',
        'Reason',
        'Date',
        'Notes'
      ],

      transactions.map(item => [

        item.reference,
        item.productName,
        item.sku,
        item.type,
        item.quantity,
        item.previousQuantity,
        item.newQuantity,
        item.reason,

        dateFormatter.format(
          new Date(item.transactionDate)
        ),

        item.notes

      ])
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-slate-500">

        <LoaderCircle className="animate-spin text-blue-600" />

        Loading reports...

      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-700">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Reports & Analytics
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Monitor inventory and business performance
        </p>

      </div>

      {/* Overview statistics */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Sales Revenue"
          value={compactMoney(totalSales)}
          icon={TrendingUp}
          color="bg-green-100 text-green-600"
          description={currency.format(totalSales)}
        />

        <StatCard
          title="Purchase Value"
          value={compactMoney(totalPurchases)}
          icon={Truck}
          color="bg-blue-100 text-blue-600"
          description={currency.format(totalPurchases)}
        />

        <StatCard
          title="Inventory Value"
          value={compactMoney(inventoryValue)}
          icon={Wallet}
          color="bg-violet-100 text-violet-600"
          description={currency.format(inventoryValue)}
        />

        <StatCard
          title="Total Orders"
          value={orders.length}
          icon={ClipboardList}
          color="bg-amber-100 text-amber-600"
          description={`${completedSales.length + completedPurchases.length} completed orders`}
        />

      </div>

      {/* Financial performance */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center gap-2">

            <BarChart3
              size={20}
              className="text-blue-600"
            />

            <h2 className="text-lg font-semibold">
              Sales & Purchase Performance
            </h2>

          </div>

          <p className="mt-1 text-sm text-slate-500">
            Completed orders over the last six months
          </p>

          <div className="mt-6">

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <BarChart data={financialData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  tickFormatter={value =>
                    compact.format(value)
                  }
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />

                <Tooltip
                  formatter={value =>
                    currency.format(value)
                  }
                />

                <Legend />

                <Bar
                  dataKey="sales"
                  name="Sales"
                  fill="#16a34a"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                />

                <Bar
                  dataKey="purchases"
                  name="Purchases"
                  fill="#2563eb"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* Order status distribution */}

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <h2 className="text-lg font-semibold">
            Order Status Distribution
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Breakdown of all order statuses
          </p>

          {orders.length > 0 ? (

            <ResponsiveContainer width="100%" height={250}>

              <PieChart>

                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                  cx="50%"
                  cy="50%"
                >

                  {statusData.map(item => (

                    <Cell
                      key={item.name}
                      fill={item.color}
                    />

                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          ) : (

            <div className="py-16 text-center text-sm text-slate-500">
              No orders available.
            </div>

          )}

          <div className="grid grid-cols-3 gap-3">

            {statusData.map(item => (

              <div
                key={item.name}
                className="rounded-lg bg-slate-50 p-3 text-center"
              >

                <p className="text-xs text-slate-500">
                  {item.name}
                </p>

                <p
                  className="mt-2 text-xl font-bold"
                  style={{ color: item.color }}
                >
                  {item.value}
                </p>

              </div>

            ))}

          </div>

        </div>

      </div>

      {/* Stock movement and top products */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        <StockChart
          data={dashboard?.stockMovement || []}
        />

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          <h2 className="text-lg font-semibold">
            Top Selling Products
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Ranked by units sold in completed orders
          </p>

          <div className="mt-5 divide-y divide-slate-100">

            {topProducts.map((product, index) => (

              <div
                key={product.sku + index}
                className="flex items-center gap-3 py-4"
              >

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-semibold text-blue-600">
                  {index + 1}
                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-semibold">
                    {product.productName}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {product.sku} · {product.quantity} sold
                  </p>

                </div>

                <p className="shrink-0 text-right text-sm font-semibold text-green-600">
                  {compactMoney(product.revenue)}
                </p>

              </div>

            ))}

            {topProducts.length === 0 && (

              <p className="py-10 text-center text-sm text-slate-500">
                No completed sales yet.
              </p>

            )}

          </div>

        </div>

      </div>

      {/* Report downloads */}

      <div>

        <h2 className="mb-4 text-lg font-semibold">
          Download Reports
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

          {[
            {
              title: 'Inventory Report',
              description: 'Product details, current stock and inventory valuation.',
              count: products.length,
              icon: Package,
              action: downloadInventory
            },
            {
              title: 'Order Report',
              description: 'All purchase and sales orders with financial details.',
              count: orders.length,
              icon: ClipboardList,
              action: downloadOrders
            },
            {
              title: 'Stock Movement Report',
              description: 'Complete Stock In and Stock Out transaction history.',
              count: transactions.length,
              icon: FileSpreadsheet,
              action: downloadTransactions
            }
          ].map(report => {

            const Icon = report.icon

            return (

              <div
                key={report.title}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >

                <div className="w-fit rounded-xl bg-blue-50 p-3 text-blue-600">

                  <Icon size={24} />

                </div>

                <h3 className="mt-4 font-semibold">
                  {report.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">
                  {report.description}
                </p>

                <p className="mt-4 text-xs text-slate-400">
                  {report.count.toLocaleString()} records
                </p>

                <button
                  onClick={report.action}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >

                  <Download size={16} />

                  Download CSV

                </button>

              </div>

            )

          })}

        </div>

      </div>

    </div>
  )
}

export default Reports
