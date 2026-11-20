
import { useState, useEffect } from 'react'

import {
  Outlet,
  useLocation
} from 'react-router-dom'

import AppSidebar from '../components/AppSidebar'
import Header from '../components/Header'

function DashboardLayout() {

  const [sidebarOpen, setSidebarOpen] = useState(false)

  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }

  }, [])

  return (

    <div className="flex min-h-screen bg-slate-50">

      <AppSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">

        <Header
          onMenuClick={() =>
            setSidebarOpen(previous => !previous)
          }
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-7">

          <Outlet />

        </main>

      </div>

    </div>

  )
}

export default DashboardLayout
