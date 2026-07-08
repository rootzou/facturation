import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Search, Edit, Trash2, AlertTriangle } from 'lucide-react'

export default function SuppliersList() {
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => { loadSuppliers() }, [currentPage, pageSize, search])

  const loadSuppliers = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(offset),
      })
      if (search.trim()) params.set('search', search.trim())

      const res = await api.get(`/suppliers?${params.toString()}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setSuppliers(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer le fournisseur "${name}" ?`)) return
    try {
      await api.post(`/suppliers/${id}/delete`)
      toast.success('Fournisseur supprime')
      loadSuppliers()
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
        <h1 className="text-2xl font-bold">Fournisseurs</h1>
        <Link to="/suppliers/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau fournisseur
        </Link>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input
              className="input-field pl-10"
              placeholder="Rechercher..."
              value={search}
              onChange={e => {
                setCurrentPage(1)
                setSearch(e.target.value)
              }}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les fournisseurs</p>
            <button onClick={loadSuppliers} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] table-fixed">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Nom</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[220px]">Email</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[130px]">Téléphone</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[120px]">Ville</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[120px]">Matricule</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap text-center w-[120px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.length === 0 ? (
                    <tr><td colSpan="6" className="py-12 text-center text-[var(--text-subtle)]">Aucun fournisseur</td></tr>
                  ) : suppliers.map(s => (
                    <tr key={s.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                      <td className="py-4 px-4 font-medium text-[var(--text-primary)] border-r border-[var(--border)]">{s.name}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] truncate">{s.email}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">{s.phone || s.mobile}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">{s.city}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] font-mono">{s.tax_id}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-subtle)] whitespace-nowrap text-center">
                        <div className="flex gap-2 justify-center">
                          <Link to={`/suppliers/${s.id}/edit`} className="p-1 text-[#7c3aed] hover:bg-[#7c3aed]/10 rounded">
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button onClick={() => handleDelete(s.id, s.name)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
