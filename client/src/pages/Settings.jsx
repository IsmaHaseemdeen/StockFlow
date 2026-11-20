
import { useState } from 'react'

import {
  UserRound,
  Mail,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Info,
  Globe,
  LoaderCircle,
  CheckCircle
} from 'lucide-react'

import { useAuth } from '../context/authContext'
import { changePassword } from '../services/authService.js'

const emptyForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
}

function Settings() {

  const { user, logout } = useAuth()

  const [form, setForm] = useState(emptyForm)

  const [visiblePasswords, setVisiblePasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function handleChange(e) {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setError('')
    setMessage('')
  }

  function togglePassword(name) {
    setVisiblePasswords(previous => ({
      ...previous,
      [name]: !previous[name]
    }))
  }

  async function handlePasswordChange(e) {
    e.preventDefault()

    if (saving) return

    setError('')
    setMessage('')

    if (form.newPassword.length < 12) {
      setError('New password must contain at least 12 characters.')
      return
    }

    if (
      new TextEncoder().encode(form.newPassword).length > 72
    ) {
      setError('Password must not exceed 72 bytes.')
      return
    }

    if (form.newPassword !== form.confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    if (form.currentPassword === form.newPassword) {
      setError('Your new password must be different from your current password.')
      return
    }

    setSaving(true)

    try {

      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      })

      setForm({ ...emptyForm })

      setVisiblePasswords({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false
      })

      setMessage('Password updated successfully.')

    } catch (error) {

      setError(
        error.response?.data?.message ||
        'Unable to update password.'
      )

    } finally {

      setSaving(false)

    }
  }

  function handleLogout() {
    if (window.confirm('Are you sure you want to sign out?')) {
      logout()
    }
  }

  const passwordFields = [
    {
      name: 'currentPassword',
      label: 'Current Password',
      autocomplete: 'current-password'
    },
    {
      name: 'newPassword',
      label: 'New Password',
      autocomplete: 'new-password'
    },
    {
      name: 'confirmPassword',
      label: 'Confirm New Password',
      autocomplete: 'new-password'
    }
  ]

  return (

    <div className="space-y-6">

      {/* Page heading */}

      <div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your account and preferences
        </p>

      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">

        {/* Left column */}

        <div className="min-w-0 space-y-6">

          {/* My Profile */}

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-2">

              <UserRound
                size={21}
                className="text-blue-600"
              />

              <h2 className="text-lg font-semibold">
                My Profile
              </h2>

            </div>

            <p className="mt-1 text-sm text-slate-500">
              Your registered account information
            </p>

            <div className="my-6 flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-5">

              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">

                {user?.name?.charAt(0).toUpperCase() || 'U'}

              </div>

              <div className="min-w-0">

                <h3 className="wrap-break-word text-lg font-semibold">
                  {user?.name}
                </h3>

                <p className="mt-1 wrap-break-word text-sm text-slate-500">
                  {user?.email}
                </p>

                <span className="mt-2 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">

                  {user?.role === 'admin'
                    ? 'Administrator'
                    : 'Staff'}

                </span>

              </div>

            </div>

            <div className="divide-y divide-slate-100">

              {[
                {
                  icon: UserRound,
                  label: 'Full Name',
                  value: user?.name
                },
                {
                  icon: Mail,
                  label: 'Email Address',
                  value: user?.email
                },
                {
                  icon: ShieldCheck,
                  label: 'Account Role',
                  value: user?.role === 'admin'
                    ? 'Administrator'
                    : 'Staff'
                },
                {
                  icon: CheckCircle,
                  label: 'Account Status',
                  value: 'Active'
                }
              ].map(item => {

                const Icon = item.icon

                return (

                  <div
                    key={item.label}
                    className="flex items-center gap-3 py-4"
                  >

                    <Icon
                      size={19}
                      className="shrink-0 text-slate-400"
                    />

                    <div className="min-w-0 flex-1">

                      <p className="text-xs text-slate-500">
                        {item.label}
                      </p>

                      <p className={`mt-1 wrap-break-word text-sm font-medium ${
                        item.label === 'Account Status'
                          ? 'text-green-600'
                          : 'text-slate-800'
                      }`}>

                        {item.value}

                      </p>

                    </div>

                  </div>

                )
              })}

            </div>

          </div>

          {/* Regional settings */}

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-2">

              <Globe
                size={21}
                className="text-blue-600"
              />

              <h2 className="text-lg font-semibold">
                Regional Settings
              </h2>

            </div>

            <p className="mt-1 text-sm text-slate-500">
              Current currency and time zone
            </p>

            <div className="mt-5 divide-y divide-slate-100">

              {[
                ['Currency', 'LKR - Sri Lankan Rupee'],
                ['Time Zone', 'Asia/Colombo (UTC+05:30)']
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="flex flex-wrap items-center justify-between gap-2 py-4 text-sm"
                >

                  <span className="text-slate-500">
                    {label}
                  </span>

                  <span className="font-medium text-slate-800">
                    {value}
                  </span>

                </div>

              ))}

            </div>

          </div>

        </div>

        {/* Right column */}

        <div className="min-w-0 space-y-6">

          {/* Change password */}

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-2">

              <Lock
                size={20}
                className="text-blue-600"
              />

              <h2 className="text-lg font-semibold">
                Change Password
              </h2>

            </div>

            <p className="mt-1 text-sm text-slate-500">
              Keep your account secure with a strong password
            </p>

            <form
              onSubmit={handlePasswordChange}
              className="mt-6 space-y-5"
            >

              {passwordFields.map(field => (

                <label
                  key={field.name}
                  className="block"
                >

                  <span className="mb-2 block text-sm font-medium">
                    {field.label}
                  </span>

                  <div className="relative">

                    <Lock
                      size={17}
                      className="absolute left-3 top-3.5 text-slate-400"
                    />

                    <input
                      name={field.name}
                      type={
                        visiblePasswords[field.name]
                          ? 'text'
                          : 'password'
                      }
                      value={form[field.name]}
                      onChange={handleChange}
                      autoComplete={field.autocomplete}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      required
                      disabled={saving}
                      className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <button
                      type="button"
                      onClick={() => togglePassword(field.name)}
                      aria-label={
                        visiblePasswords[field.name]
                          ? `Hide ${field.label}`
                          : `Show ${field.label}`
                      }
                      className="absolute right-3 top-3.5 text-slate-400"
                    >

                      {visiblePasswords[field.name]
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}

                    </button>

                  </div>

                </label>

              ))}

              <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-3">

                <Info
                  size={18}
                  className="mt-0.5 shrink-0 text-blue-600"
                />

                <p className="text-xs leading-relaxed text-blue-700">
                  Use a unique password with at least 12 characters.
                  Choose a password that you do not use elsewhere.
                </p>

              </div>

              {error && (

                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>

              )}

              {message && (

                <p
                  role="status"
                  className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
                >
                  {message}
                </p>

              )}

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >

                {saving
                  ? <LoaderCircle size={18} className="animate-spin" />
                  : <Lock size={17} />}

                {saving ? 'Updating...' : 'Update Password'}

              </button>

            </form>

          </div>

          {/* Sign out */}

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-2">

              <LogOut
                size={20}
                className="text-red-600"
              />

              <h2 className="text-lg font-semibold">
                Sign Out
              </h2>

            </div>

            <p className="mt-2 text-sm text-slate-500">
              End your current StockFlow session.
            </p>

            <button
              onClick={handleLogout}
              disabled={saving}
              className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
            >

              <LogOut size={18} />

              Sign Out

            </button>

          </div>

        </div>

      </div>

      {/* Footer */}

      <p className="pb-4 text-center text-xs text-slate-400">
        StockFlow v1.0.0 © {new Date().getFullYear()}
      </p>

    </div>

  )
}

export default Settings
