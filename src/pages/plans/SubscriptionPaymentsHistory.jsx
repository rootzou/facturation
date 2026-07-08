import { useState, useEffect } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { CreditCard, Building2, CheckCircle, XCircle, Clock, AlertTriangle, Search } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_CONFIG = {
  pending:              { label: 'En attente',      icon: Clock,      className: 'badge-warning' },
  processing:           { label: 'En cours',        icon: Clock,      className: 'badge-info' },
  pending_verification: { label: 'En verification', icon: Clock,      className: 'badge-warning' },
  completed:            { label: 'Complete',        icon: CheckCircle, className: 'badge-success' },
  failed:               { label: 'Echoue',          icon: XCircle,    className: 'bg-red-100 text-red-700' },
  rejected:             { label: 'Rejete',          icon: XCircle,    className: 'bg-red-100 text-red-700' },
}

export default function SubscriptionPaymentsHistory() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { loadHistory() }, [])

  const loadHistory = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/subscription-payments/history')
      const data = res?.data ?? res
      setPayments(Array.isArray(data) ? data : [])
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const getMethodIcon = (method) => {
    return method === 'card' ? CreditCard : Building2
  }

  const getMethodLabel = (method) => {
    return method === 'card' ? 'Carte bancaire' : 'Virement'
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Historique des paiements</h1>
      <p className="text-[var(--text-muted)]">Tous vos paiements d'abonnement</p>

      <div className="card">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <button onClick={loadHistory} className="btn-secondary mt-4 text-sm">Reessayer</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Date</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Plan</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Cycle</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Methode</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Montant</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Statut</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Reference</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucun paiement d'abonnement</td></tr>
                ) : payments.map(p => {
                  const StatusIcon = STATUS_CONFIG[p.status]?.icon || Clock
                  const MethodIcon = getMethodIcon(p.payment_method)
                  return (
                    <tr key={p.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                      <td className="py-3 px-4 text-sm whitespace-nowrap">{new Date(p.created_at).toLocaleDateString('fr-FR')}</td>
                      <td className="py-3 px-4 text-sm font-medium">{p.plan_name}</td>
                      <td className="py-3 px-4 text-sm capitalize">{p.billing_cycle === 'yearly' ? 'Annuel' : 'Mensuel'}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                          <MethodIcon className="w-4 h-4" />
                          {getMethodLabel(p.payment_method)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm font-bold">{Number(p.amount).toFixed(2)} TND</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_CONFIG[p.status]?.className || 'bg-gray-100'}`}>
                          <StatusIcon className="w-3 h-3" />
                          {STATUS_CONFIG[p.status]?.label || p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm font-mono text-[var(--text-muted)]">{p.reference || '-'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
