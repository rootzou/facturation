import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard,
  CalendarDays,
  FileText,
  Users,
  UserCheck,
  Briefcase,
  ShoppingCart,
  Building2,
  Settings,
  CreditCard,
  ChevronLeft,
  BarChart3,
  CircleDollarSign,
  Truck,
  Shield,
  X,
  Bell,
  ClipboardList,
  Ticket,
  FileArchive,
  Tag,
  Mail,
  Flag,
  Key,
  Wrench,
} from 'lucide-react'

const commonSections = [
  {
    title: 'Général',
    items: [
      { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, module: null },
      { to: '/reports', label: 'Rapports', icon: BarChart3, module: null },
      { to: '/agenda', label: 'Agenda', icon: CalendarDays, module: null },
      { to: '/plans', label: 'Abonnement', icon: CreditCard, module: null },
      { to: '/plans/history', label: 'Paiements', icon: CircleDollarSign, module: null },
      { to: '/settings', label: 'Paramètres', icon: Settings, module: null },
    ],
  },
  {
    title: 'Administration',
    adminOnly: true,
    items: [
      { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, module: null },
      { to: '/admin/payments', label: 'Paiements', icon: CreditCard, module: null },
      { to: '/admin/users', label: 'Utilisateurs', icon: Users, module: null },
      { to: '/admin/plans', label: 'Plans', icon: Shield, module: null },
      { to: '/admin/companies', label: 'Societes', icon: Building2, module: null },
      { to: '/admin/settings', label: 'Parametres', icon: Settings, module: null },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell, module: null },
      { to: '/admin/audit-logs', label: 'Audit', icon: ClipboardList, module: null },
      { to: '/admin/tickets', label: 'Tickets', icon: Ticket, module: null },
      { to: '/admin/platform-invoices', label: 'Factures', icon: FileArchive, module: null },
      { to: '/admin/coupons', label: 'Coupons', icon: Tag, module: null },
      { to: '/admin/email-templates', label: 'Emails', icon: Mail, module: null },
      { to: '/admin/feature-flags', label: 'Flags', icon: Flag, module: null },
      { to: '/admin/api-tokens', label: 'API Tokens', icon: Key, module: null },
      { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench, module: null },
      { to: '/admin/reports', label: 'Rapports', icon: BarChart3, module: null },
    ],
  },
  {
    title: 'Facturation',
    items: [
      { to: '/invoices', label: 'Factures', icon: FileText, module: 'invoices' },
      { to: '/quotes', label: 'Devis', icon: FileText, module: 'invoices' },
      { to: '/products', label: 'Produits', icon: ShoppingCart, module: 'invoices' },
      { to: '/stock', label: 'Stock', icon: ShoppingCart, module: 'invoices' },
      { to: '/suppliers', label: 'Fournisseurs', icon: Truck, module: 'invoices' },
      { to: '/expenses', label: 'Depenses', icon: CircleDollarSign, module: 'invoices' },
      { to: '/payments', label: 'Paiements', icon: CircleDollarSign, module: 'invoices' },
    ],
  },
  {
    title: 'CRM',
    items: [
      { to: '/clients', label: 'Clients', icon: Users, module: 'crm' },
      { to: '/contacts', label: 'Contacts', icon: UserCheck, module: 'crm' },
      { to: '/deals', label: 'Opportunités', icon: BarChart3, module: 'crm' },
    ],
  },
  {
    title: 'Ressources humaines',
    items: [
      { to: '/employees', label: 'Employés', icon: UserCheck, module: 'hr' },
      { to: '/departments', label: 'Départements', icon: Building2, module: 'hr' },
      { to: '/attendance', label: 'Présences', icon: CalendarDays, module: 'hr' },
      { to: '/leaves', label: 'Congés', icon: Briefcase, module: 'hr' },
      { to: '/payroll', label: 'Paie', icon: CircleDollarSign, module: 'hr' },
    ],
  },
]

function SidebarLink({ to, label, icon: Icon, collapsed }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
          isActive
            ? 'bg-[#7c3aed]/10 text-[#8b5cf6] font-medium'
            : 'text-[var(--text-muted)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)]'
        }`
      }
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      {!collapsed && <span className="text-sm">{label}</span>}
      {!collapsed && (
        <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-1 h-1 rounded-full bg-[var(--border2)]" />
        </div>
      )}
    </NavLink>
  )
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const { hasModule, user } = useAuth()
  const isSuperAdmin = user?.role === 'super_admin'

  const sections = commonSections.filter(s => !s.adminOnly || isSuperAdmin)

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full bg-[var(--surface)] border-r border-[var(--border)] z-50 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-[var(--border)]">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#06b6d4] flex items-center justify-center">
                <span className="text-white text-xs font-bold">S</span>
              </div>
              <span className="text-base font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] to-[#06b6d4]">
                SaaS Pro
              </span>
            </div>
          )}
          {collapsed && (
            <div className="mx-auto w-7 h-7 rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#06b6d4] flex items-center justify-center">
              <span className="text-white text-xs font-bold">S</span>
            </div>
          )}
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg hover:bg-[var(--hover-bg)] hidden md:block"
          >
            <ChevronLeft
              className={`w-5 h-5 text-[var(--text-muted)] transition-transform duration-200 ${
                collapsed ? 'rotate-180' : ''
              }`}
            />
          </button>
          <button
            onClick={onMobileClose}
            className="p-1.5 rounded-lg hover:bg-[var(--hover-bg)] md:hidden"
          >
            <X className="w-5 h-5 text-[var(--text-muted)]" />
          </button>
        </div>

        <nav className="p-3 overflow-y-auto max-h-[calc(100vh-4rem)]">
          <div className="space-y-5">
            {sections.map((section) => {
              const visibleItems = section.items.filter(
                (item) => !item.module || hasModule(item.module),
              )
              if (!visibleItems.length) return null

              return (
                <section key={section.title} className="space-y-1">
                  {!collapsed && (
                    <div className="px-3 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                      {section.title}
                    </div>
                  )}
                  <div className="space-y-0.5">
                    {visibleItems.map((item) => (
                      <SidebarLink
                        key={item.to}
                        to={item.to}
                        label={item.label}
                        icon={item.icon}
                        collapsed={collapsed}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        </nav>
      </aside>
    </>
  )
}
