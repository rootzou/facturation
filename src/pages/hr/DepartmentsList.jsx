import { useState, useEffect } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Edit, Trash2, Building2, AlertTriangle } from 'lucide-react'

export default function DepartmentsList() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', manager_id: '' })
  const [employees, setEmployees] = useState([])
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDepartments()
    api.get('/employees?limit=100').then(r => {
      const payload = r?.data ?? r
      setEmployees(payload?.data?.data ?? payload?.data ?? [])
    }).catch(err => { const m = err?.message || 'Erreur'; setError(m); toast.error(m) })
  }, [currentPage, pageSize])

  const loadDepartments = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const res = await api.get(`/departments?limit=${pageSize}&offset=${offset}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setDepartments(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', description: '', manager_id: '' })
    setShowModal(true)
  }

  const openEdit = (dept) => {
    setEditing(dept)
    setForm({ name: dept.name, description: dept.description || '', manager_id: dept.manager_id || '' })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) { toast.error('Nom requis'); return }
    try {
      if (editing) {
        await api.post(`/departments/${editing.id}/edit`, form)
        toast.success('Departement mis a jour')
      } else {
        await api.post('/departments', form)
        toast.success('Departement cree')
      }
      setShowModal(false)
      loadDepartments()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce departement ?')) return
    try {
      await api.delete(`/departments/${id}`)
      toast.success('Departement supprime')
      loadDepartments()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Departements</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau departement
        </button>
      </div>

      <div className="space-y-4">
        {loading ? <LoadingSpinner /> : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les departements</p>
            <button onClick={loadDepartments} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : departments.length === 0 ? (
          <div className="col-span-full text-center py-12 text-[var(--text-subtle)]">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Aucun departement</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map(d => (
              <div key={d.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{d.name}</h3>
                    <p className="text-sm text-[var(--text-muted)]">{d.employee_count || 0} employe(s)</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(d)} className="text-[#7c3aed]"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(d.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                {d.description && <p className="text-sm text-[var(--text-muted)]">{d.description}</p>}
              </div>
            ))}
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
          <div className="bg-[var(--surface)] rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">{editing ? 'Modifier' : 'Nouveau'} departement</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Nom *</label>
                <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea className="input-field" rows="2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
                <button type="submit" className="btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
