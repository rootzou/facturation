import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import {
  Building2, Users, CreditCard, LayoutDashboard, TrendingUp,
  CheckCircle, Clock, AlertTriangle, DollarSign, ArrowRight
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadDashboard() }, [])

  const loadDashboard = async () => {
    try {
      const res = await api.get('/admin/dashboard')
      setStats(res?.data ?? res)
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'super_admin') {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-amber-400" />
        <p className="font-medium text-[var(--text-secondary)]">Acces reserve au super administrateur</p>
      </div>
    )
  }

  if (loading) return <LoadingSpinner size="lg" />

  const cards = [
    { label: 'Societes', value: stats?.total_companies, sub: `${stats?.active_companies} actives`, icon: Building2, color: 'from-[#7c3aed] to-[#a855f7]' },
    { label: 'Utilisateurs', value: stats?.total_users, icon: Users, color: 'from-[#06b6d4] to-[#22d3ee]' },
    { label: 'Abonnements actifs', value: stats?.active_subscriptions, icon: CheckCircle, color: 'from-[#10b981] to-[#34d399]' },
    { label: 'Revenu total', value: `${Number(stats?.revenue || 0).toFixed(2)} TND`, icon: DollarSign, color: 'from-[#f59e0b] to-[#fbbf24]' },
    { label: 'Paiements', value: stats?.total_payments, sub: `${stats?.completed_payments} confirmes, ${stats?.pending_payments} en attente`, icon: CreditCard, color: 'from-[#ef4444] to-[#f87171]' },
    { label: 'Plans actifs', value: stats?.total_plans, icon: LayoutDashboard, color: 'from-[#8b5cf6] to-[#a78bfa]' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Administration</h1>
          <p className="text-[var(--text-muted)] text-sm">Tableau de bord plateforme</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(c => (
          <div key={c.label} className="card p-5 flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center flex-shrink-0`}>
              <c.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{c.value}</p>
              <p className="text-sm text-[var(--text-muted)]">{c.label}</p>
              {c.sub && <p className="text-xs text-[var(--text-subtle)] mt-0.5">{c.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold mb-3">Gestions rapides</h3>
          <div className="space-y-2">
            {[
              { to: '/admin/payments', label: 'Paiements en attente', icon: Clock, count: stats?.pending_payments },
              { to: '/admin/users', label: 'Gestion des utilisateurs', icon: Users },
              { to: '/admin/plans', label: 'Gestion des plans', icon: LayoutDashboard },
              { to: '/admin/companies', label: 'Gestion des societes', icon: Building2 },
              { to: '/admin/settings', label: 'Parametres generaux', icon: TrendingUp },
            ].map(item => (
              <button
                key={item.to}
                onClick={() => navigate(item.to)}
                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-[var(--hover-bg)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-[var(--text-muted)]" />
                  <span className="text-sm">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.count !== undefined && (
                    <span className="text-xs bg-[#7c3aed]/10 text-[#7c3aed] px-2 py-0.5 rounded-full">{item.count}</span>
                  )}
                  <ArrowRight className="w-4 h-4 text-[var(--text-subtle)]" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold mb-3">Dernieres societes inscrites</h3>
          <div className="space-y-3">
            {stats?.recent_companies?.map(c => (
              <div key={c.id} className="flex items-center justify-between p-2">
                <div>
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{c.email || '-'}</p>
                </div>
                <span className="text-xs text-[var(--text-subtle)]">{new Date(c.created_at).toLocaleDateString('fr-FR')}</span>
              </div>
            ))}
            {(!stats?.recent_companies || stats.recent_companies.length === 0) && (
              <p className="text-sm text-[var(--text-subtle)] text-center py-4">Aucune societe</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
