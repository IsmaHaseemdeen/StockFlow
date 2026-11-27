
import {
  Bell,
  LogOut,
  UserRound,
  Menu
} from 'lucide-react'

import { Link } from 'react-router-dom'

import { useAuth }  from '../context/useAuth.js'

function Header({ onMenuClick }) {

  const { user, logout } = useAuth()

  return (

    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">

      {/* Heading and mobile menu */}

      <div className="flex min-w-0 items-center gap-3">

        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div className="min-w-0">

          <p className="truncate text-sm font-semibold text-slate-800 sm:text-lg">
            Inventory Management
          </p>

          <p className="mt-1 hidden text-xs text-slate-500 sm:block">
            Manage your business inventory
          </p>

        </div>

      </div>

      {/* User information */}

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        <Link
          to="/"
          aria-label="View dashboard alerts"
          title="View dashboard alerts"
          className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 sm:block"
        >
          <Bell size={21} />
        </Link>

        <Link
          to="/settings"
          aria-label="Account settings"
          className="flex items-center gap-3 sm:border-l sm:border-slate-200 sm:pl-4"
        >

          <div className="rounded-full bg-blue-100 p-2.5 text-blue-600">
            <UserRound size={20} />
          </div>

          <div className="hidden md:block">

            <p className="text-sm font-semibold text-slate-800">
              {user?.name}
            </p>

            <p className="mt-0.5 text-xs capitalize text-slate-500">
              {user?.role}
            </p>

          </div>

        </Link>

        <button
          onClick={logout}
          aria-label="Logout"
          title="Logout"
          className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
        >

          <LogOut size={17} />

          <span className="hidden sm:inline">
            Logout
          </span>

        </button>

      </div>

    </header>

  )
}

export default Header
