import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="orbit-glow-bg" />
      <div className="relative z-10">
        <div className="print:hidden">
          <Sidebar
            collapsed={collapsed}
            onToggle={() => setCollapsed(!collapsed)}
            mobileOpen={mobileOpen}
            onMobileClose={() => setMobileOpen(false)}
          />
        </div>
        <div
          className={`transition-all duration-300 ${
            collapsed ? 'ml-0 md:ml-16' : 'ml-0 md:ml-64'
          } print:ml-0`}
        >
          <div className="print:hidden">
            <Header onMenuClick={() => setMobileOpen(true)} />
          </div>
          <main className="p-6 print:p-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
