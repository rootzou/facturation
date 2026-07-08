import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import { ClipboardList, AlertTriangle, Search } from 'lucide-react'

export default function AdminAuditLogs() {
  const { user } = useAuth()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  useEffect(() => { load() }, [currentPage, pageSize, actionFilter])

  const load = async () => {
    setLoading(true)
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (actionFilter) params.set('action', actionFilter)
      const res = await api.get(`/admin/audit-logs?${params.toString()}`)
      const payload = res?.data ?? res
      setLogs(Array.isArray(payload?.data) ? payload.data : [])
      setTotal(Number(payload?.total ?? 0))
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter(l =>
    !search || l.action?.toLowerCase().includes(search.toLowerCase()) ||
    l.user_email?.toLowerCase().includes(search.toLowerCase()) ||
    l.entity_type?.toLowerCase().includes(search.toLowerCase())
  )

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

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
        <h1 className="text-2xl font-bold">Journal d'audit</h1>
        <div className="text-sm text-[var(--text-muted)]">{total} entree(s)</div>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input className="input pl-9" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={actionFilter} onChange={e => { setActionFilter(e.target.value); setCurrentPage(1) }}>
          <option value="">Toutes les actions</option>
          <option value="create_notification">Notification creee</option>
          <option value="create_coupon">Coupon cree</option>
          <option value="toggle_feature_flag">Flag bascule</option>
          <option value="create_platform_invoice">Facture creee</option>
          <option value="create_api_token">API token cree</option>
          <option value="update_ticket">Ticket mis a jour</option>
          <option value="start_maintenance">Maintenance debutee</option>
          <option value="end_maintenance">Maintenance terminee</option>
        </select>
        <button onClick={load} className="btn-secondary text-sm">Actualiser</button>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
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
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Date</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Action</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Utilisateur</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Type</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">ID</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Details</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">IP</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucune entree</td></tr>
                ) : filteredLogs.map(l => (
                  <tr key={l.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm whitespace-nowrap">{new Date(l.created_at).toLocaleString('fr-FR')}</td>
                    <td className="py-3 px-4 text-sm font-medium">{l.action}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-muted)]">{l.user_email || `User #${l.user_id}`}</td>
                    <td className="py-3 px-4 text-sm">{l.entity_type || '-'}</td>
                    <td className="py-3 px-4 text-sm">{l.entity_id || '-'}</td>
                    <td className="py-3 px-4 text-sm max-w-[200px] truncate text-[var(--text-muted)]">{l.details}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-subtle)]">{l.ip_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > pageSize && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            total={total}
            pageSize={pageSize}
            startItem={(currentPage - 1) * pageSize + 1}
            endItem={Math.min(currentPage * pageSize, total)}
            onPageChange={setCurrentPage}
            onPageSizeChange={(s) => { setPageSize(s); setCurrentPage(1) }}
          />
        )}
      </div>
    </div>
  )
}
