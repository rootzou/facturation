import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { ArrowLeft, ArrowDown, ArrowUp, RotateCcw, AlertTriangle } from 'lucide-react'

const MOVEMENT_TYPES = {
  in: { label: 'Entree', color: 'badge-success', icon: ArrowDown },
  out: { label: 'Sortie', color: 'badge-danger', icon: ArrowUp },
  adjustment: { label: 'Ajustement', color: 'badge-info', icon: RotateCcw },
}

export default function StockMovements() {
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(15)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => { loadMovements() }, [currentPage, pageSize, typeFilter, dateFrom, dateTo])

  const loadMovements = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (typeFilter) params.set('movement_type', typeFilter)
      if (dateFrom) params.set('date_from', dateFrom)
      if (dateTo) params.set('date_to', dateTo)

      const res = await api.get(`/stock/movements?${params.toString()}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setMovements(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Link to="/stock" className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold">Mouvements de stock</h1>
      </div>

      <div className="card space-y-4">
        <div className="flex flex-nowrap items-center gap-2">
          <select
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={typeFilter}
            onChange={e => { setCurrentPage(1); setTypeFilter(e.target.value) }}
          >
            <option value="">Tous les types</option>
            {Object.entries(MOVEMENT_TYPES).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>

          <input type="date" className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={dateFrom} onChange={e => { setCurrentPage(1); setDateFrom(e.target.value) }} />

          <input type="date" className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={dateTo} onChange={e => { setCurrentPage(1); setDateTo(e.target.value) }} />

          <div className="ml-auto text-xs text-[var(--text-subtle)] flex-shrink-0 whitespace-nowrap">
            {total > 0 ? `${total} mouvement(s)` : 'Aucun'}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les mouvements</p>
            <button onClick={loadMovements} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] table-fixed">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Date</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Produit</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Type</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right">Quantite</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right">Stock apres</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Reference</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap">Enregistre par</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.length === 0 ? (
                    <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucun mouvement</td></tr>
                  ) : movements.map(m => {
                    const typeInfo = MOVEMENT_TYPES[m.movement_type] || MOVEMENT_TYPES.adjustment
                    const TypeIcon = typeInfo.icon
                    return (
                      <tr key={m.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                        <td className="py-3 px-4 text-sm text-[var(--text-primary)] border-r border-[var(--border)] whitespace-nowrap">
                          {new Date(m.created_at).toLocaleDateString('fr-FR')} {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 px-4 border-r border-[var(--border)]">
                          <p className="font-medium text-sm text-[var(--text-primary)]">{m.product_name}</p>
                          {m.product_reference && <p className="text-xs text-[var(--text-muted)]">{m.product_reference}</p>}
                        </td>
                        <td className="py-3 px-4 border-r border-[var(--border)]">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${typeInfo.color}`}>
                            <TypeIcon className="w-3 h-3" />
                            {typeInfo.label}
                          </span>
                        </td>
                        <td className={`py-3 px-4 text-sm font-bold border-r border-[var(--border)] text-right ${
                          m.movement_type === 'in' ? 'text-[#10b981]' : m.movement_type === 'out' ? 'text-[#ef4444]' : 'text-[#7c3aed]'
                        }`}>
                          {m.movement_type === 'in' ? '+' : m.movement_type === 'out' ? '-' : ''}
                          {Number(m.quantity).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-secondary)] border-r border-[var(--border)] text-right font-medium">
                          {Number(m.stock_quantity).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-muted)] border-r border-[var(--border)]">
                          {m.reference_type ? `${m.reference_type} #${m.reference_id}` : (m.notes || '-')}
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-muted)]">
                          {m.created_by_firstname ? `${m.created_by_firstname} ${m.created_by_lastname || ''}` : '-'}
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
              onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1) }}
            />
          </>
        )}
      </div>
    </div>
  )
}
