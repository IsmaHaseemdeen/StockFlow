import { NavLink } from 'react-router-dom'

import {
  Box,
  LayoutDashboard,
  Boxes,
  Tags,
  Truck,
  ArrowLeftRight,
  ShoppingCart,
  BarChart3,
  Sparkles,
  Settings,
  X
} from 'lucide-react'

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Products', path: '/products', icon: Boxes },
  { name: 'Categories', path: '/categories', icon: Tags },
  { name: 'Suppliers', path: '/suppliers', icon: Truck },
  { name: 'Stock Management', path: '/stock', icon: ArrowLeftRight },
  { name: 'Orders', path: '/orders', icon: ShoppingCart },
  { name: 'Reports', path: '/reports', icon: BarChart3 },
  { name: 'Inventory Assistant', path: '/assistant', icon: Sparkles },
  { name: 'Settings', path: '/settings', icon: Settings }
]

function AppSidebar({ isOpen, onClose }) {

  return (
    <>
      {/* Mobile overlay */}

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}

      <aside className={`
        fixed inset-y-0 left-0 z-50
        flex h-dvh w-60 shrink-0 flex-col
        overflow-y-auto bg-slate-950 text-white
        transition-transform duration-300
        lg:sticky lg:top-0 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>

        {/* Logo */}

        <div className="flex items-center gap-3 px-5 py-6">

          <div className="rounded-xl bg-blue-600/15 p-3 text-blue-500">
            <Box size={28} />
          </div>

          <div className="flex-1">

            <h1 className="text-2xl font-bold">
              Stock<span className="text-blue-500">Flow</span>
            </h1>

            <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">
              Inventory System
            </p>

          </div>

          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="text-slate-400 lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}

        <div className="flex-1 px-4 py-5">

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-2">

            {menuItems.map(item => {

              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center gap-3 rounded-xl
                    px-3 py-3.5 text-sm font-medium
                    transition-colors
                    ${isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                  `}
                >

                  <Icon size={20} className="shrink-0" />

                  {item.name}

                </NavLink>
              )
            })}

          </nav>

        </div>

        {/* Sidebar footer */}

        <div className="m-4 rounded-xl border border-slate-800 bg-slate-900 p-4">

          <p className="text-sm font-semibold">
            StockFlow v1.0
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Inventory Management
          </p>

          <div className="mt-3 flex items-center gap-2">

            <span className="h-2 w-2 rounded-full bg-green-500" />

            <span className="text-xs text-slate-400">
              Inventory Workspace
            </span>

          </div>

        </div>

      </aside>
    </>
  )
}

export default AppSidebar
