
import {
  Navigate,
  Outlet
} from 'react-router-dom'

import { LoaderCircle } from 'lucide-react'

import { useAuth } from '../context/authContext'

function ProtectedRoute() {

  const { user, loading } = useAuth()

  if (loading) {

    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-slate-50 text-slate-500">

        <LoaderCircle className="animate-spin text-blue-600" />

        Loading StockFlow...

      </div>
    )
  }

  if (!user) {

    return <Navigate to="/login" replace />

  }

  return <Outlet />
}

export default ProtectedRoute
