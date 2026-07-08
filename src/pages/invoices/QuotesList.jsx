import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Search, Eye, Edit, Trash2, AlertTriangle } from 'lucide-react'
import { QUOTE_STATUS } from '../../utils/constants'

export default function QuotesList() {
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => { loadQuotes() }, [currentPage, pageSize, statusFilter])

  const loadQuotes = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (search.trim()) params.set('search', search.trim())
      if (statusFilter) params.set('status', statusFilter)

      const res = await api.get(`/quotes?${params.toString()}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setQuotes(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, number) => {
    if (!confirm(`Supprimer le devis "${number}" ?`)) return
    try {
      await api.delete(`/quotes/${id}`)
      toast.success('Devis supprime')
      loadQuotes()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const clientName = (q) => {
    if (q.client_firstname || q.client_lastname) {
      return `${q.client_firstname || ''} ${q.client_lastname || ''}`.trim()
    }
    return q.client_company || 'N/A'
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Devis</h1>
        <Link to="/quotes/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau devis
        </Link>
      </div>

      <div className="card space-y-4">
        <div className="flex flex-nowrap items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input
              className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface2)] focus:bg-[var(--surface)] transition-colors"
              placeholder="Rechercher numero, client..."
              value={search}
              onChange={e => { setCurrentPage(1); setSearch(e.target.value) }}
            />
          </div>

          <select
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={statusFilter}
            onChange={e => { setCurrentPage(1); setStatusFilter(e.target.value) }}
          >
            <option value="">Tous les statuts</option>
            {Object.entries(QUOTE_STATUS).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>

          <div className="ml-auto text-xs text-[var(--text-subtle)] flex-shrink-0 whitespace-nowrap">
            {total > 0 ? `${total} devis` : 'Aucun'}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les devis</p>
            <button onClick={loadQuotes} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] table-fixed">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">N\u00b0 Devis</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Client</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Date</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Validite</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right">Total</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Statut</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap text-center w-[120px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quotes.length === 0 ? (
                    <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucun devis</td></tr>
                  ) : quotes.map(q => (
                    <tr key={q.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                      <td className="py-3 px-4 font-medium text-[#7c3aed] whitespace-nowrap border-r border-[var(--border)]">
                        <Link to={`/quotes/${q.id}`} className="hover:underline">{q.quote_number}</Link>
                      </td>
                      <td className="py-3 px-4 text-sm text-[var(--text-secondary)] border-r border-[var(--border)] truncate">{clientName(q)}</td>
                      <td className="py-3 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">{q.issue_date}</td>
                      <td className="py-3 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">{q.valid_until || '-'}</td>
                      <td className="py-3 px-4 text-sm font-medium text-[var(--text-primary)] border-r border-[var(--border)] text-right">
                        {Number(q.total).toFixed(2)} <span className="text-xs text-[var(--text-muted)]">TND</span>
                      </td>
                      <td className="py-3 px-4 border-r border-[var(--border)]">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${QUOTE_STATUS[q.status]?.color}`}>
                          {QUOTE_STATUS[q.status]?.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-[var(--text-subtle)] whitespace-nowrap text-center">
                        <div className="flex gap-2 justify-center">
                          <Link to={`/quotes/${q.id}`} className="p-1 text-[#7c3aed] hover:bg-[#7c3aed]/10 rounded">
                            <Eye className="w-4 h-4" />
                          </Link>
                          {q.status === 'draft' && (
                            <>
                              <Link to={`/quotes/${q.id}/edit`} className="p-1 text-[var(--text-secondary)] hover:bg-[var(--surface2)] rounded">
                                <Edit className="w-4 h-4" />
                              </Link>
                              <button onClick={() => handleDelete(q.id, q.quote_number)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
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
              onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1) }}
            />
          </>
        )}
      </div>
    </div>
  )
}
