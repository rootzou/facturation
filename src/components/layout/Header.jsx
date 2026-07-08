import { useAuth } from '../../context/AuthContext'
import { LogOut, User, Building2, Menu, Sun, Moon } from 'lucide-react'
import { useState, useEffect } from 'react'
import AgendaNotifications from './AgendaNotifications'

export default function Header({ onMenuClick }) {
  const { user, company, logout } = useAuth()
  const [showMenu, setShowMenu] = useState(false)
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('orbit-theme')
    return saved !== null ? saved === 'dark' : true
  })

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('orbit-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <header className="h-16 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg hover:bg-[var(--hover-bg)] md:hidden"
        >
          <Menu className="w-5 h-5 text-[var(--text-secondary)]" />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {company?.name || 'SaaS Facturation'}
          </h2>
          <p className="text-xs text-[var(--text-subtle)]">
            {user?.role === 'admin' ? 'Administrateur' : user?.role === 'manager' ? 'Gestionnaire' : 'Utilisateur'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setDark(!dark)}
          className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[var(--hover-bg)] transition-colors"
          aria-label={dark ? 'Mode clair' : 'Mode sombre'}
        >
          {dark ? <Sun className="w-5 h-5 text-[var(--text-muted)]" /> : <Moon className="w-5 h-5 text-[var(--text-muted)]" />}
        </button>
        <AgendaNotifications />
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--hover-bg)] transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#06b6d4] flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {user?.firstname} {user?.lastname}
              </p>
              <p className="text-xs text-[var(--text-muted)] capitalize">{user?.role}</p>
            </div>
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-[var(--surface2)] rounded-lg shadow-lg border border-[var(--border)] py-1 z-20">
                <div className="px-4 py-2 border-b border-[var(--border)]">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{user?.email}</p>
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3" /> {company?.name}
                  </p>
                </div>
                <button
                  onClick={() => { logout(); setShowMenu(false) }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Déconnexion
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
