import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import {
  CreditCard, Building2, CheckCircle, XCircle, Clock, AlertTriangle,
  Search, Check, Ban, ExternalLink, Info
} from 'lucide-react'

const STATUS_CONFIG = {
  pending:              { label: 'Initie',        icon: Clock,      className: 'badge-warning' },
  processing:           { label: 'En cours (CB)',  icon: Clock,      className: 'badge-info' },
  pending_verification: { label: 'En verification', icon: Clock,    className: 'badge-warning' },
  completed:            { label: 'Complete',       icon: CheckCircle, className: 'badge-success' },
  failed:               { label: 'Echoue',         icon: XCircle,    className: 'bg-red-100 text-red-700' },
  rejected:             { label: 'Rejete',         icon: XCircle,    className: 'bg-red-100 text-red-700' },
}

const FILTER_TABS = [
  { value: '', label: 'Tous' },
  { value: 'pending', label: 'Initie' },
  { value: 'pending_verification', label: 'En verification' },
  { value: 'completed', label: 'Confirmes' },
  { value: 'failed', label: 'Echoues' },
]

export default function SuperAdminPayments() {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => { loadPayments() }, [currentPage, pageSize, statusFilter])

  const loadPayments = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (statusFilter) params.set('status', statusFilter)

      const res = await api.get(`/subscription-payments/all?${params.toString()}`)
      const payload = res?.data ?? res
      setPayments(Array.isArray(payload?.data) ? payload.data : [])
      setTotal(Number(payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async (id) => {
    setActionLoading(id)
    try {
      await api.post(`/subscription-payments/${id}/confirm`)
      toast.success('Paiement confirme')
      loadPayments()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (id) => {
    const notes = prompt('Motif du rejet (optionnel):')
    setActionLoading(id)
    try {
      await api.post(`/subscription-payments/${id}/reject`, { notes: notes || undefined })
      toast.success('Paiement rejete')
      loadPayments()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setActionLoading(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  if (!user || user.role !== 'super_admin') {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-amber-400" />
        <p className="font-medium text-[var(--text-secondary)]">Acces reserve au super administrateur</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestion des paiements</h1>
        <div className="text-sm text-[var(--text-muted)]">{total} paiement(s)</div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_TABS.map(tab => (
          <button
            key={tab.value}
            onClick={() => { setStatusFilter(tab.value); setCurrentPage(1) }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === tab.value
                ? 'bg-[#7c3aed] text-white'
                : 'bg-[var(--surface2)] text-[var(--text-muted)] hover:bg-[var(--hover-bg)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <button onClick={loadPayments} className="btn-secondary mt-4 text-sm">Reessayer</button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Date</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Societe</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Client</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Plan</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Montant</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Methode</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Virement</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Statut</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr><td colSpan="9" className="py-12 text-center text-[var(--text-subtle)]">Aucun paiement</td></tr>
                  ) : payments.map(p => {
                    const StatusIcon = STATUS_CONFIG[p.status]?.icon || Clock
                    const MethodIcon = p.payment_method === 'card' ? CreditCard : Building2
                    return (
                      <tr key={p.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                        <td className="py-3 px-4 text-sm whitespace-nowrap">{new Date(p.created_at).toLocaleDateString('fr-FR')}</td>
                        <td className="py-3 px-4 text-sm font-medium">{p.company_name}</td>
                        <td className="py-3 px-4 text-sm text-[var(--text-muted)]">{p.firstname} {p.lastname}<br/><span className="text-xs">{p.email}</span></td>
                        <td className="py-3 px-4 text-sm">{p.plan_name}</td>
                        <td className="py-3 px-4 text-sm font-bold">{Number(p.amount).toFixed(2)} TND</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                            <MethodIcon className="w-4 h-4" />
                            {p.payment_method === 'card' ? 'CB' : 'Virement'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {p.payment_method === 'bank_transfer' && p.bank_name ? (
                            <div className="text-xs" title={p.notes || ''}>
                              <p className="font-medium">{p.bank_name}</p>
                              <p className="text-[var(--text-subtle)]">{p.bank_transfer_date}</p>
                              {p.transfer_declared_at && (
                                <p className="text-[var(--text-subtle)]">
                                  Declare le {new Date(p.transfer_declared_at).toLocaleDateString('fr-FR')}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-[var(--text-subtle)]">-</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_CONFIG[p.status]?.className || 'bg-gray-100'}`}>
                            <StatusIcon className="w-3 h-3" />
                            {STATUS_CONFIG[p.status]?.label || p.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {['pending', 'pending_verification'].includes(p.status) && p.payment_method === 'bank_transfer' ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleConfirm(p.id)}
                                disabled={actionLoading === p.id}
                                className="p-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                                title="Confirmer"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleReject(p.id)}
                                disabled={actionLoading === p.id}
                                className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                                title="Rejeter"
                              >
                                <Ban className="w-4 h-4" />
                              </button>
                            </div>
                          ) : p.payment_method === 'card' && p.paymee_token ? (
                            <a
                              href={`https://sandbox.paymee.tn/checkout/${p.paymee_token}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[#7c3aed] hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" /> Voir
                            </a>
                          ) : (
                            <span className="text-xs text-[var(--text-subtle)]">-</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              total={total}
              pageSize={pageSize}
              startItem={startItem}
              endItem={endItem}
              onPageChange={setCurrentPage}
              onPageSizeChange={(s) => { setPageSize(s); setCurrentPage(1) }}
            />
          </>
        )}
      </div>
    </div>
  )
}
