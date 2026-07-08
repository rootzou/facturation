import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import { Plus, Edit, Trash2, Mail, Phone, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ClientsList() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => { loadClients() }, [currentPage, pageSize])

  const loadClients = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const res = await api.get(`/clients?limit=${pageSize}&offset=${offset}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setClients(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce client ?')) return
    try {
      await api.delete(`/clients/${id}`)
      toast.success('Client supprime')
      loadClients()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Clients</h1>
        <Link to="/clients/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau client
        </Link>
      </div>

      <div className="card space-y-4">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les clients</p>
            <button onClick={loadClients} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clients.length === 0 ? (
                <div className="col-span-full text-center py-8 text-[var(--text-subtle)]">Aucun client</div>
              ) : (
                clients.map(c => (
                  <div key={c.id} className="border border-[var(--border)] rounded-lg p-4 hover:shadow-sm transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-medium">{c.firstname} {c.lastname}</h3>
                        {c.company_name && <p className="text-sm text-[var(--text-muted)]">{c.company_name}</p>}
                      </div>
                      <span className={`badge ${c.type === 'company' ? 'badge-info' : 'badge-success'}`}>
                        {c.type === 'company' ? 'Societe' : 'Individu'}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-[var(--text-muted)]">
                      {c.email && <p className="flex items-center gap-1"><Mail className="w-3 h-3" /> {c.email}</p>}
                      {c.phone && <p className="flex items-center gap-1"><Phone className="w-3 h-3" /> {c.phone}</p>}
                    </div>
                    <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-[var(--border)]">
                      <Link to={`/clients/${c.id}/edit`} className="text-[#7c3aed] hover:text-[#6d28d9]"><Edit className="w-4 h-4" /></Link>
                      <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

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
          </>
        )}
      </div>
    </div>
  )
}
