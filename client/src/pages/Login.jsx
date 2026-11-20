
import { useState } from 'react'

import { Navigate } from 'react-router-dom'

import {
  Boxes,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  Package,
  BarChart3,
  Truck
} from 'lucide-react'

import { useAuth } from '../context/authContext'

function Login() {

  const { user, loading, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {

    e.preventDefault()

    if (submitting) return

    setSubmitting(true)
    setError('')

    try {

      await login({
        email: email.trim(),
        password
      })

    } catch (error) {

      setError(
        error.response?.data?.message ||
        'Unable to sign in. Check your connection.'
      )

    } finally {

      setSubmitting(false)

    }
  }

  if (loading) {

    return (
      <div className="flex min-h-screen items-center justify-center">

        <LoaderCircle className="animate-spin text-blue-600" />

      </div>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return (

    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">

      {/* Branding section */}

      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative flex items-center gap-3">

          <div className="rounded-xl bg-blue-600 p-3">
            <Boxes size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              StockFlow
            </h1>

            <p className="text-xs text-slate-400">
              Inventory Management System
            </p>
          </div>

        </div>

        <div className="relative max-w-lg">

          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-blue-400">
            Smarter Inventory Management
          </p>

          <h2 className="text-5xl font-bold leading-tight">
            Your inventory.
            <br />
            Under control.
          </h2>

          <p className="mt-6 text-lg leading-relaxed text-slate-400">
            Manage products, suppliers, stock movements and business orders from one centralized platform.
          </p>

          <div className="mt-10 space-y-5">

            {[
              {
                icon: Package,
                text: 'Real-time inventory tracking'
              },
              {
                icon: Truck,
                text: 'Supplier and order management'
              },
              {
                icon: BarChart3,
                text: 'Business reports and analytics'
              }
            ].map(item => {

              const Icon = item.icon

              return (

                <div
                  key={item.text}
                  className="flex items-center gap-4"
                >

                  <div className="rounded-lg bg-white/10 p-3 text-blue-400">
                    <Icon size={21} />
                  </div>

                  <span className="text-sm text-slate-200">
                    {item.text}
                  </span>

                </div>

              )
            })}

          </div>

        </div>

        <p className="relative text-xs text-slate-500">
          StockFlow © {new Date().getFullYear()}
        </p>

      </div>

      {/* Login section */}

      <div className="flex items-center justify-center p-6 sm:p-12">

        <div className="w-full max-w-md">

          <div className="mb-8 flex items-center gap-3 lg:hidden">

            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <Boxes size={28} />
            </div>

            <h1 className="text-2xl font-bold">
              StockFlow
            </h1>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Sign in to your StockFlow account
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >

              <label className="block">

                <span className="mb-2 block text-sm font-medium">
                  Email Address
                </span>

                <div className="relative">

                  <Mail
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="username"
                    required
                    disabled={submitting}
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                </div>

              </label>

              <label className="block">

                <span className="mb-2 block text-sm font-medium">
                  Password
                </span>

                <div className="relative">

                  <Lock
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={submitting}
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-slate-400"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >

                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}

                  </button>

                </div>

              </label>

              {error && (

                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>

              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >

                {submitting
                  ? <LoaderCircle size={18} className="animate-spin" />
                  : null}

                {submitting ? 'Signing in...' : 'Sign In'}

                {!submitting && <ArrowRight size={18} />}

              </button>

            </form>

            <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400">

              <ShieldCheck size={16} />

              Secure inventory management

            </div>

          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            StockFlow · Inventory Management System
          </p>

        </div>

      </div>

    </div>

  )
}

export default Login
