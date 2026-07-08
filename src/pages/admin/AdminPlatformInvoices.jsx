import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { FileArchive, AlertTriangle, Plus, Search, Eye, CheckCircle, XCircle, Clock } from 'lucide-react'

const STATUS_CONFIG = {
  draft: { label: 'Brouillon', className: 'bg-gray-100 text-gray-700' },
  sent: { label: 'Envoyee', className: 'bg-blue-100 text-blue-700' },
  paid: { label: 'Payee', className: 'bg-green-100 text-green-700' },
  overdue: { label: 'En retard', className: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Annulee', className: 'bg-gray-100 text-gray-700' },
}

export default function AdminPlatformInvoices() {
  const { user } = useAuth()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ company_id: '', amount: '', tax_amount: '0', due_date: '', notes: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [currentPage, pageSize, statusFilter])

  const load = async () => {
    setLoading(true)
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (statusFilter) params.set('status', statusFilter)
      const res = await api.get(`/admin/platform-invoices?${params.toString()}`)
      const payload = res?.data ?? res
      setInvoices(Array.isArray(payload?.data) ? payload.data : [])
      setTotal(Number(payload?.total ?? 0))
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.company_id || !form.amount) return toast.error('Societe et montant requis')
    setSaving(true)
    try {
      await api.post('/admin/platform-invoices/create', form)
      toast.success('Facture creee')
      setShowModal(false)
      setForm({ company_id: '', amount: '', tax_amount: '0', due_date: '', notes: '' })
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.post(`/admin/platform-invoices/${id}`, { status })
      toast.success('Statut mis a jour')
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Factures plateforme</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle facture
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['', 'draft', 'sent', 'paid', 'overdue', 'cancelled'].map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setCurrentPage(1) }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? 'bg-[#7c3aed] text-white' : 'bg-[var(--surface2)] text-[var(--text-muted)] hover:bg-[var(--hover-bg)]'}`}>
            {s ? STATUS_CONFIG[s]?.label : 'Tous'}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <button onClick={load} className="btn-secondary mt-4 text-sm">Reessayer</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Numero</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Societe</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Montant</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Taxe</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Total</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Echeance</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Statut</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr><td colSpan="8" className="py-12 text-center text-[var(--text-subtle)]">Aucune facture</td></tr>
                ) : invoices.map(inv => (
                  <tr key={inv.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm font-mono font-medium">{inv.number}</td>
                    <td className="py-3 px-4 text-sm">{inv.company_name}</td>
                    <td className="py-3 px-4 text-sm">{Number(inv.amount).toFixed(2)} TND</td>
                    <td className="py-3 px-4 text-sm">{Number(inv.tax_amount).toFixed(2)} TND</td>
                    <td className="py-3 px-4 text-sm font-bold">{Number(inv.total_amount).toFixed(2)} TND</td>
                    <td className="py-3 px-4 text-sm">{new Date(inv.due_date).toLocaleDateString('fr-FR')}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_CONFIG[inv.status]?.className}`}>
                        {STATUS_CONFIG[inv.status]?.label || inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        {inv.status === 'draft' && (
                          <button onClick={() => updateStatus(inv.id, 'sent')} className="btn-secondary text-xs py-1 px-2" title="Marquer envoyee">
                            <Eye className="w-3 h-3" />
                          </button>
                        )}
                        {['sent', 'overdue'].includes(inv.status) && (
                          <button onClick={() => updateStatus(inv.id, 'paid')} className="btn-secondary text-xs py-1 px-2 text-green-600" title="Marquer payee">
                            <CheckCircle className="w-3 h-3" />
                          </button>
                        )}
                        {['sent', 'draft'].includes(inv.status) && (
                          <button onClick={() => updateStatus(inv.id, 'cancelled')} className="btn-secondary text-xs py-1 px-2 text-red-600" title="Annuler">
                            <XCircle className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          currentPage={currentPage}
          totalPages={Math.max(1, Math.ceil(total / pageSize))}
          total={total}
          pageSize={pageSize}
          startItem={total === 0 ? 0 : (currentPage - 1) * pageSize + 1}
          endItem={Math.min(currentPage * pageSize, total)}
          onPageChange={setCurrentPage}
          onPageSizeChange={(s) => { setPageSize(s); setCurrentPage(1) }}
        />
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold">Nouvelle facture</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label">ID Societe</label>
                <input className="input" type="number" value={form.company_id} onChange={e => setForm({ ...form, company_id: e.target.value })} placeholder="ID de la societe" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Montant HT</label>
                  <input className="input" type="number" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
                </div>
                <div>
                  <label className="label">Taxe</label>
                  <input className="input" type="number" step="0.01" value={form.tax_amount} onChange={e => setForm({ ...form, tax_amount: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Echeance</label>
                <input className="input" type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea className="input" rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Creation...' : 'Creer la facture'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
