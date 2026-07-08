import { useState, useEffect } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { LEAVE_TYPES } from '../../utils/constants'

export default function LeavesPage() {
  const [leaves, setLeaves] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ employee_id: '', type: 'annual', start_date: '', end_date: '', reason: '' })
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
    api.get('/employees?limit=100').then(r => {
      const payload = r?.data ?? r
      setEmployees(payload?.data?.data ?? payload?.data ?? [])
    }).catch(() => {})
  }, [currentPage, pageSize])

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const res = await api.get(`/leaves?limit=${pageSize}&offset=${offset}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setLeaves(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) { const message = err?.message || 'Erreur de chargement'; setError(message); toast.error(message) }
    finally { setLoading(false) }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.employee_id || !form.start_date || !form.end_date) {
      toast.error('Tous les champs requis'); return
    }
    try {
      await api.post('/leaves', form)
      toast.success('Demande de conge creee')
      setShowModal(false)
      setForm({ employee_id: '', type: 'annual', start_date: '', end_date: '', reason: '' })
      loadData()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const handleApprove = async (id) => {
    try {
      await api.put(`/leaves/approve/${id}`)
      toast.success('Conge approuve')
      loadData()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const handleReject = async (id) => {
    try {
      await api.put(`/leaves/reject/${id}`)
      toast.success('Conge refuse')
      loadData()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const statusColor = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' }
  const statusLabel = { pending: 'En attente', approved: 'Approuve', rejected: 'Refuse' }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  if (loading) return <LoadingSpinner size="lg" />
  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Conges</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les conges</p>
            <button onClick={loadData} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Conges</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle demande
        </button>
      </div>

      <div className="card space-y-4">
        {leaves.length === 0 ? (
          <p className="text-[var(--text-subtle)] text-center py-8">Aucune demande de conge</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-[var(--text-muted)]">
                  <th className="pb-3">Employe</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Du</th>
                  <th className="pb-3">Au</th>
                  <th className="pb-3">Motif</th>
                  <th className="pb-3">Statut</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map(l => (
                  <tr key={l.id} className="border-b border-[var(--border)]">
                    <td className="py-3 font-medium">{l.firstname} {l.lastname}</td>
                    <td className="py-3"><span className="badge-gray">{LEAVE_TYPES.find(t => t.value === l.type)?.label || l.type}</span></td>
                    <td className="py-3">{l.start_date}</td>
                    <td className="py-3">{l.end_date}</td>
                    <td className="py-3 text-sm text-[var(--text-muted)]">{l.reason || '-'}</td>
                    <td className="py-3"><span className={statusColor[l.status]}>{statusLabel[l.status]}</span></td>
                    <td className="py-3">
                      {l.status === 'pending' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleApprove(l.id)} className="text-[#10b981] hover:text-green-800"><CheckCircle className="w-4 h-4" /></button>
                          <button onClick={() => handleReject(l.id)} className="text-[#ef4444] hover:text-red-800"><XCircle className="w-4 h-4" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          startItem={startItem}
          endItem={endItem}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setCurrentPage(1)
          }}
        />
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-semibold mb-4">Nouvelle demande de conge</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Employe *</label>
                <select className="input-field" value={form.employee_id} onChange={e => setForm({ ...form, employee_id: e.target.value })} required>
                  <option value="">Selectionner</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.firstname} {e.lastname}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select className="input-field" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {LEAVE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Date debut *</label>
                  <input type="date" className="input-field" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date fin *</label>
                  <input type="date" className="input-field" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Motif</label>
                <textarea className="input-field" rows="2" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
                <button type="submit" className="btn-primary">Creer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
