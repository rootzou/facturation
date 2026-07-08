import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Search, Trash2, Eye, Banknote, Building2, FileCheck, CreditCard, Circle, AlertTriangle } from 'lucide-react'
import { PAYMENT_METHODS } from '../../utils/constants'

const METHOD_ICONS = {
  cash: Banknote,
  bank_transfer: Building2,
  check: FileCheck,
  credit_card: CreditCard,
  other: Circle,
}

export default function PaymentsList() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => { loadPayments() }, [currentPage, pageSize, search, methodFilter, dateFrom, dateTo])

  const loadPayments = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(offset),
      })
      if (search.trim()) params.set('search', search.trim())
      if (methodFilter) params.set('payment_method', methodFilter)
      if (dateFrom) params.set('date_from', dateFrom)
      if (dateTo) params.set('date_to', dateTo)

      const res = await api.get(`/payments?${params.toString()}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setPayments(Array.isArray(rows) ? rows : [])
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
    if (!confirm('Supprimer ce paiement ?')) return
    try {
      await api.delete(`/payments/${id}`)
      toast.success('Paiement supprime')
      loadPayments()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const getInvoiceLabel = (payment) => {
    const clientName = payment.client_firstname || payment.client_lastname
      ? `${payment.client_firstname || ''} ${payment.client_lastname || ''}`.trim()
      : null
    const companyName = payment.client_company
    const supplierName = payment.supplier_name

    const party = clientName || companyName || supplierName || 'N/A'
    return { number: payment.invoice_number || 'N/A', party }
  }

  const getPaymentMethodStyle = (method) => {
    const styles = {
      cash: 'badge-success',
      bank_transfer: 'badge-info',
      check: 'bg-purple-100 text-purple-700',
      credit_card: 'bg-orange-100 text-orange-700',
      other: 'bg-[var(--surface2)] text-[var(--text-secondary)]',
    }
    return styles[method] || styles.other
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Paiements</h1>
        <Link to="/payments/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau paiement
        </Link>
      </div>

      <div className="card space-y-4">
        <div className="flex flex-nowrap items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input
              className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface2)] focus:bg-[var(--surface)] transition-colors"
              placeholder="Rechercher facture, reference..."
              value={search}
              onChange={e => { setCurrentPage(1); setSearch(e.target.value) }}
            />
          </div>

          <select
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-32"
            value={methodFilter}
            onChange={e => { setCurrentPage(1); setMethodFilter(e.target.value) }}
          >
            <option value="">Methode</option>
            {Object.entries(PAYMENT_METHODS).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>

          <input
            type="date"
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={dateFrom}
            onChange={e => { setCurrentPage(1); setDateFrom(e.target.value) }}
            placeholder="Du"
          />

          <input
            type="date"
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={dateTo}
            onChange={e => { setCurrentPage(1); setDateTo(e.target.value) }}
            placeholder="Au"
          />

          <div className="ml-auto text-xs text-[var(--text-subtle)] flex-shrink-0 whitespace-nowrap">
            {total > 0 ? `${total} paiement(s)` : 'Aucun'}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les paiements</p>
            <button onClick={loadPayments} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] table-fixed">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Date</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Facture</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Client / Fournisseur</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Methode</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Reference</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right">Montant</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap text-center w-[80px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucun paiement</td></tr>
                  ) : payments.map(p => {
                    const invoice = getInvoiceLabel(p)
                    const MethodIcon = METHOD_ICONS[p.payment_method] || Circle
                    return (
                      <tr key={p.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                        <td className="py-3 px-4 text-sm text-[var(--text-primary)] border-r border-[var(--border)] whitespace-nowrap">
                          {p.payment_date}
                        </td>
                        <td className="py-3 px-4 border-r border-[var(--border)]">
                          <Link to={`/invoices/${p.invoice_id}`} className="text-[#7c3aed] hover:underline font-medium text-sm">
                            {invoice.number}
                          </Link>
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-secondary)] border-r border-[var(--border)] truncate">
                          {invoice.party}
                        </td>
                        <td className="py-3 px-4 border-r border-[var(--border)]">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentMethodStyle(p.payment_method)}`}>
                            <MethodIcon className="w-3 h-3" />
                            {PAYMENT_METHODS[p.payment_method]?.label || p.payment_method}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-muted)] border-r border-[var(--border)] font-mono truncate">
                          {p.reference || '-'}
                        </td>
                        <td className="py-3 px-4 text-sm font-bold text-[var(--text-primary)] border-r border-[var(--border)] text-right">
                          {Number(p.amount).toFixed(2)} <span className="text-xs font-normal text-[var(--text-muted)]">TND</span>
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-subtle)] whitespace-nowrap text-center">
                          <button onClick={() => handleDelete(p.id)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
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
