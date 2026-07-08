import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { Link } from 'react-router-dom'
import { FileText, Users, UserCheck, DollarSign, TrendingUp, AlertCircle, AlertTriangle, BarChart3 } from 'lucide-react'
import { INVOICE_STATUS } from '../../utils/constants'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { hasModule } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard').then(res => {
      setData(res.data)
    }).catch(err => {
      const message = err?.response?.data?.message || err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner size="lg" />
  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tableau de bord</h1>
        <div className="card text-center py-12">
          <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-[var(--color-orbit-danger)]" />
          <p className="font-medium text-[var(--text-secondary)]">{error}</p>
          <p className="text-sm text-[var(--text-muted)] mt-1">Impossible de charger le tableau de bord</p>
          <button onClick={() => window.location.reload()} className="btn-secondary mt-4 text-sm">
            Reessayer
          </button>
        </div>
      </div>
    )
  }
  if (!data) return null

  const stats = data.stats

  const statCards = [
    { label: 'Clients', value: stats?.clients_count || 0, icon: Users, gradient: 'from-[#7c3aed] to-[#8b5cf6]' },
    { label: 'Factures', value: stats?.invoices_count || 0, icon: FileText, gradient: 'from-[#06b6d4] to-[#22d3ee]' },
    { label: 'Employés', value: stats?.employees_count || 0, icon: UserCheck, gradient: 'from-[#10b981] to-[#34d399]' },
    { label: 'Revenus', value: `${(stats?.total_revenue || 0).toLocaleString()} TND`, icon: DollarSign, gradient: 'from-[#f59e0b] to-[#fbbf24]' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tableau de bord</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Aperçu de votre activité</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            data.subscription?.status === 'active'
              ? 'bg-[#10b9811a] text-[#10b981]'
              : 'bg-[#f59e0b1a] text-[#f59e0b]'
          }`}>
            {data.subscription?.plan_name || 'Gratuit'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => {
          const Icon = card.icon
          return (
            <div key={card.label} className="card hover:border-[var(--border2)] transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--text-muted)]">{card.label}</p>
                  <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">{card.value}</p>
                </div>
                <div className={`bg-gradient-to-br ${card.gradient} p-3 rounded-lg shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#7c3aed]" />
            Revenus (6 mois)
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.revenue_chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface2)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)'
                }}
              />
              <Bar dataKey="revenue" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#06b6d4]" />
            Factures récentes
          </h3>
          <div className="space-y-2">
            {data.recent_invoices?.length > 0 ? data.recent_invoices.map(inv => (
              <Link key={inv.id} to={`/invoices/${inv.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--hover-bg)] transition-colors">
                <div>
                  <p className="font-medium text-sm text-[var(--text-primary)]">{inv.number}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{inv.company_name || `${inv.firstname} ${inv.lastname}`}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-[var(--text-primary)]">{inv.total.toLocaleString()} TND</p>
                  <span className={INVOICE_STATUS[inv.status]?.color}>{INVOICE_STATUS[inv.status]?.label}</span>
                </div>
              </Link>
            )) : (
              <p className="text-[var(--text-muted)] text-center py-4">Aucune facture récente</p>
            )}
          </div>
        </div>
      </div>

      {stats?.pending_invoices > 0 && (
        <div className="bg-[#f59e0b]/10 border border-[#f59e0b]/20 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-[#f59e0b]" />
          <p className="text-[#f59e0b] text-sm">
            <strong>{stats.pending_invoices} facture(s)</strong> en attente de paiement.
            <Link to="/invoices?status=pending" className="underline ml-1 font-medium">Voir</Link>
          </p>
        </div>
      )}
    </div>
  )
}
