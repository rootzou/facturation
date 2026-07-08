import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import { Plus, Edit, Trash2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function EmployeesList() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => { loadEmployees() }, [currentPage, pageSize])

  const loadEmployees = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const res = await api.get(`/employees?limit=${pageSize}&offset=${offset}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setEmployees(Array.isArray(rows) ? rows : [])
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
    if (!confirm('Supprimer cet employe ?')) return
    try {
      await api.delete(`/employees/${id}`)
      toast.success('Employe supprime')
      loadEmployees()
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
        <h1 className="text-2xl font-bold">Employes</h1>
        <Link to="/employees/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvel employe
        </Link>
      </div>

      <div className="card space-y-4">
        {loading ? (<LoadingSpinner />) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les employes</p>
            <button onClick={loadEmployees} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] table-fixed">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[100px]">Code</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Nom & Prenom</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[150px]">Poste</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[200px]">Email</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[130px]">Telephone</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right w-[120px]">Salaire</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[100px]">Statut</th>
                    <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap text-center w-[100px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr><td colSpan="8" className="py-12 text-center text-[var(--text-subtle)]">Aucun employe</td></tr>
                  ) : employees.map(e => (
                    <tr key={e.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] font-mono">{e.employee_code || '-'}</td>
                      <td className="py-4 px-4 font-medium text-[var(--text-primary)] border-r border-[var(--border)]">{e.firstname} {e.lastname}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] truncate">{e.position || '-'}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] truncate">{e.email || '-'}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">{e.phone || '-'}</td>
                      <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right font-medium">{Number(e.salary).toLocaleString()} TND</td>
                      <td className="py-4 px-4 text-sm whitespace-nowrap border-r border-[var(--border)]">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${e.active ? 'badge-success' : 'badge-danger'}`}>{e.active ? 'Actif' : 'Inactif'}</span>
                      </td>
                      <td className="py-4 px-4 text-sm text-[var(--text-subtle)] whitespace-nowrap text-center">
                        <div className="flex gap-2 justify-center">
                          <Link to={`/employees/${e.id}/edit`} className="text-[#7c3aed] hover:text-[#6d28d9]"><Edit className="w-4 h-4" /></Link>
                          <button onClick={() => handleDelete(e.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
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
