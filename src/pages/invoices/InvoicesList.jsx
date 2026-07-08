import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import { Plus, Search, Eye, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { INVOICE_STATUS, INVOICE_TYPES } from '../../utils/constants'

export default function InvoicesList() {
  const [invoices, setInvoices] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  useEffect(() => { loadInvoices() }, [currentPage, pageSize, typeFilter, statusFilter])

  const loadInvoices = async () => {
    setLoading(true)
    try {
      setError('')
      let url = `/invoices?limit=${pageSize}&offset=${(currentPage - 1) * pageSize}`
      if (typeFilter) url += `&type=${typeFilter}`
      if (statusFilter) url += `&status=${statusFilter}`
      const res = await api.get(url)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setInvoices(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) { const message = err?.message || 'Erreur de chargement'; setError(message); toast.error(message) }
    finally { setLoading(false) }
  }

  const entityName = (inv) => {
    if (inv.type === 'purchase') return inv.supplier_name || 'Fournisseur'
    return inv.client_firstname
      ? `${inv.client_firstname} ${inv.client_lastname || ''}`
      : (inv.client_company || 'Client')
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Factures</h1>
        <Link to="/invoices/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle facture
        </Link>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input className="input-field pl-10" placeholder="Rechercher..." value={search}
              onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input-field w-40" value={typeFilter}
            onChange={e => { setTypeFilter(e.target.value); setCurrentPage(1) }}>
            <option value="">Tous les types</option>
            <option value="sale">Ventes (entrees)</option>
            <option value="purchase">Achats (sorties)</option>
          </select>
          <select className="input-field w-40" value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1) }}>
            <option value="">Tous les statuts</option>
            {Object.entries(INVOICE_STATUS).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
        </div>

        {loading ? <LoadingSpinner /> : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les factures</p>
            <button onClick={loadInvoices} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px] table-fixed">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[100px]">Type</th>
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[140px]">N° Facture</th>
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Client / Fournisseur</th>
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[120px]">Date</th>
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[120px]">Échéance</th>
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right w-[130px]">Total</th>
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] w-[120px]">Statut</th>
                  <th className="py-4 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap text-center w-[100px]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr><td colSpan="8" className="py-12 text-center text-[var(--text-subtle)]">Aucune facture</td></tr>
                ) : invoices.map(inv => (
                  <tr key={inv.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                    <td className="py-4 px-4 text-sm whitespace-nowrap border-r border-[var(--border)]">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${INVOICE_TYPES[inv.type]?.color}`}>{INVOICE_TYPES[inv.type]?.label}</span>
                    </td>
                    <td className="py-4 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap border-r border-[var(--border)]">{inv.number}</td>
                    <td className="py-4 px-4 text-sm text-[var(--text-secondary)] border-r border-[var(--border)] truncate">{entityName(inv)}</td>
                    <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">{inv.issue_date}</td>
                    <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">{inv.due_date}</td>
                    <td className="py-4 px-4 text-sm text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right font-medium">{Number(inv.total).toLocaleString()} TND</td>
                    <td className="py-4 px-4 text-sm whitespace-nowrap border-r border-[var(--border)]">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${INVOICE_STATUS[inv.status]?.color}`}>{INVOICE_STATUS[inv.status]?.label}</span>
                    </td>
                    <td className="py-4 px-4 text-sm text-[var(--text-subtle)] whitespace-nowrap text-center">
                      <Link to={`/invoices/${inv.id}`} className="text-[#7c3aed] hover:text-[#6d28d9]">
                        <Eye className="w-4 h-4" />
                      </Link>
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
    </div>
  )
}
