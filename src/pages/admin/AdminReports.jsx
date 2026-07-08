import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { AlertTriangle, TrendingUp, TrendingDown, DollarSign, Users, CreditCard, Ticket, BarChart3 } from 'lucide-react'

export default function AdminReports() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/reports')
      const payload = res?.data ?? res
      setData(payload)
    } catch (err) {
      setError(err?.message || 'Erreur')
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

  if (loading) return <LoadingSpinner />
  if (error) return (
    <div className="text-center py-12 text-[var(--text-muted)]">
      <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
      <p className="font-medium text-[var(--text-secondary)]">{error}</p>
      <button onClick={load} className="btn-secondary mt-4 text-sm">Reessayer</button>
    </div>
  )

  const cards = [
    { label: 'MRR (30j)', value: `${Number(data?.mrr || 0).toFixed(2)} TND`, icon: DollarSign, color: 'bg-green-100 text-green-600' },
    { label: 'Taux de churn', value: `${data?.churn_rate || 0}%`, icon: TrendingDown, color: data?.churn_rate > 10 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600' },
    { label: 'Abonnements actifs', value: (data?.total_subs || 0) - (data?.canceled_subs || 0), icon: Users, color: 'bg-purple-100 text-purple-600' },
    { label: 'Resilies', value: data?.canceled_subs || 0, icon: TrendingUp, color: 'bg-amber-100 text-amber-600' },
    { label: 'Tickets ouverts', value: data?.open_tickets || 0, icon: Ticket, color: 'bg-rose-100 text-rose-600' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Rapports avances</h1>
        <button onClick={load} className="btn-secondary text-sm">Actualiser</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {cards.map(c => (
          <div key={c.label} className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-[var(--text-muted)]">{c.label}</p>
              <div className={`p-2 rounded-lg ${c.color}`}>
                <c.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <h3 className="font-bold mb-4">Revenus par mois (6 mois)</h3>
          {data?.revenue_by_month?.length > 0 ? (
            <div className="space-y-2">
              {data.revenue_by_month.map(r => (
                <div key={r.month} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <span className="text-sm">{r.month}</span>
                  <span className="text-sm font-bold">{Number(r.total).toFixed(2)} TND</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-subtle)]">Aucune donnee</p>
          )}
        </div>

        <div className="card p-4">
          <h3 className="font-bold mb-4">Croissance societes (6 mois)</h3>
          {data?.monthly_growth?.length > 0 ? (
            <div className="space-y-2">
              {data.monthly_growth.map(m => (
                <div key={m.month} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <span className="text-sm">{m.month}</span>
                  <span className="text-sm font-bold">{m.count} societe(s)</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-subtle)]">Aucune donnee</p>
          )}
        </div>

        <div className="card p-4">
          <h3 className="font-bold mb-4">Repartition par plan</h3>
          {data?.plan_distribution?.length > 0 ? (
            <div className="space-y-2">
              {data.plan_distribution.map(p => (
                <div key={p.code || p.name} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <span className="text-sm">{p.name}</span>
                  <span className="text-sm font-bold">{p.count} abonne(s)</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-subtle)]">Aucune donnee</p>
          )}
        </div>

        <div className="card p-4">
          <h3 className="font-bold mb-4">Moyens de paiement</h3>
          {data?.payment_methods?.length > 0 ? (
            <div className="space-y-2">
              {data.payment_methods.map(p => (
                <div key={p.payment_method} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <span className="text-sm capitalize">{p.payment_method === 'bank_transfer' ? 'Virement' : 'CB'}</span>
                  <div className="text-right">
                    <p className="text-sm font-bold">{Number(p.total).toFixed(2)} TND</p>
                    <p className="text-xs text-[var(--text-subtle)]">{p.count} transaction(s)</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-subtle)]">Aucune donnee</p>
          )}
        </div>
      </div>
    </div>
  )
}
