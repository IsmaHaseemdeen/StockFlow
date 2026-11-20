
import { useState, useEffect } from 'react'

import {
  Package,
  AlertTriangle,
  Wallet,
  Boxes,
  LoaderCircle
} from 'lucide-react'

import StatCard from '../components/StatCard'
import CategoryChart from '../components/CategoryChart'
import LowStockAlerts from '../components/LowStockAlerts'
import StockChart from '../components/StockChart'
import RecentTransactions from '../components/RecentTransactions'

import { getDashboard } from '../services/dashboardService.js'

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

function Dashboard() {

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    let active = true

    getDashboard()
      .then(result => {
        if (active) setData(result)
      })
      .catch(error => {

        if (active) {

          setError(
            error.response?.data?.message ||
            'Unable to load dashboard data.'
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

  // Loading screen

  if (loading) {

    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-slate-500">

        <LoaderCircle className="animate-spin text-blue-600" />

        Loading dashboard...

      </div>
    )
  }

  // Error screen

  if (error || !data) {

    return (
      <div
        role="alert"
        className="rounded-lg bg-red-50 p-5 text-red-700"
      >

        {error || 'Dashboard data unavailable.'}

      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Welcome back! Here's your inventory overview.
        </p>

      </div>

      {/* Inventory statistics */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Products"
          value={data.totalProducts}
          icon={Package}
          color="bg-blue-100 text-blue-600"
          description={`${data.totalUnits.toLocaleString()} units in inventory`}
        />

        <StatCard
          title="Low Stock Items"
          value={data.lowStockCount}
          icon={AlertTriangle}
          color="bg-amber-100 text-amber-600"
          description="Requires restocking"
        />

        <StatCard
          title="Inventory Value"
          value={formatCompactCurrency(data.inventoryValue)}
          icon={Wallet}
          color="bg-green-100 text-green-600"
          description={currency.format(data.inventoryValue)}
        />

        <StatCard
          title="Out of Stock"
          value={data.outOfStockCount}
          icon={Boxes}
          color="bg-red-100 text-red-600"
          description="Unavailable products"
        />

      </div>

      {/* Inventory analytics */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        <StockChart data={data.stockMovement || []} />

        <CategoryChart data={data.categoryData} />

      </div>

      {/* Recent activity and stock alerts */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        <RecentTransactions
          transactions={data.recentTransactions || []}
        />

        <LowStockAlerts
          products={data.lowStockProducts}
        />

      </div>

    </div>
  )
}

export default Dashboard
