import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Search, Edit, Trash2, Tag, Banknote, Building2, FileCheck, CreditCard, Circle, AlertTriangle } from 'lucide-react'
import { PAYMENT_METHODS } from '../../utils/constants'

const METHOD_ICONS = { cash: Banknote, bank_transfer: Building2, check: FileCheck, credit_card: CreditCard, other: Circle }

export default function ExpensesList() {
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [total, setTotal] = useState(0)
  const [totalAmount, setTotalAmount] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => { loadCategories() }, [])
  useEffect(() => { loadExpenses() }, [currentPage, pageSize, categoryFilter, methodFilter, dateFrom, dateTo])

  const loadCategories = async () => {
    try {
      const res = await api.get('/expense-categories?limit=100')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setCategories(Array.isArray(rows) ? rows : [])
    } catch (err) { const message = err?.message || 'Erreur'; setError(message); toast.error(message) }
  }

  const loadExpenses = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (search.trim()) params.set('search', search.trim())
      if (categoryFilter) params.set('category_id', categoryFilter)
      if (methodFilter) params.set('payment_method', methodFilter)
      if (dateFrom) params.set('date_from', dateFrom)
      if (dateTo) params.set('date_to', dateTo)

      const res = await api.get(`/expenses?${params.toString()}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setExpenses(Array.isArray(rows) ? rows : [])
      const totalCount = Number(payload?.data?.total ?? payload?.total ?? 0)
      setTotal(totalCount)

      const sum = rows.reduce((acc, e) => acc + Number(e.amount || 0), 0)
      setTotalAmount(sum)
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, desc) => {
    if (!confirm(`Supprimer la depense "${desc}" ?`)) return
    try {
      await api.delete(`/expenses/${id}`)
      toast.success('Depense supprimee')
      loadExpenses()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const getMethodStyle = (method) => {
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
        <h1 className="text-2xl font-bold">Depenses</h1>
        <Link to="/expenses/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle depense
        </Link>
      </div>

      <div className="card space-y-4">
        <div className="flex flex-nowrap items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input
              className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface2)] focus:bg-[var(--surface)] transition-colors"
              placeholder="Rechercher..."
              value={search}
              onChange={e => { setCurrentPage(1); setSearch(e.target.value) }}
            />
          </div>

          <select
            className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-32"
            value={categoryFilter}
            onChange={e => { setCurrentPage(1); setCategoryFilter(e.target.value) }}
          >
            <option value="">Categorie</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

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

          <input type="date" className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={dateFrom} onChange={e => { setCurrentPage(1); setDateFrom(e.target.value) }} />

          <input type="date" className="py-2 px-2.5 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none transition-colors flex-shrink-0 w-36"
            value={dateTo} onChange={e => { setCurrentPage(1); setDateTo(e.target.value) }} />

          <div className="w-px h-5 bg-[var(--border)] flex-shrink-0" />

          <Link to="/expense-categories" className="py-2 px-3 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] hover:bg-[var(--surface)] hover:border-[var(--border2)] transition-colors flex items-center gap-1.5 flex-shrink-0">
            <Tag className="w-3.5 h-3.5" /> Categories
          </Link>

          <div className="ml-auto text-xs text-[var(--text-subtle)] flex-shrink-0 whitespace-nowrap">
            {total > 0 ? `${total} depense(s)` : 'Aucune'}
          </div>
        </div>

        {totalAmount > 0 && (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-[var(--text-muted)]">Total affiche:</span>
            <span className="font-bold text-[#ef4444]">{totalAmount.toFixed(2)} TND</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les depenses</p>
            <button onClick={loadExpenses} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] table-fixed">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Date</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Description</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Categorie</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Methode</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Reference</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)] text-right">Montant</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap text-center w-[100px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.length === 0 ? (
                    <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucune depense</td></tr>
                  ) : expenses.map(e => {
                    const MethodIcon = METHOD_ICONS[e.payment_method] || Circle
                    return (
                      <tr key={e.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                        <td className="py-3 px-4 text-sm text-[var(--text-primary)] border-r border-[var(--border)] whitespace-nowrap">{e.expense_date}</td>
                        <td className="py-3 px-4 text-sm text-[var(--text-primary)] border-r border-[var(--border)] truncate font-medium">{e.description}</td>
                        <td className="py-3 px-4 border-r border-[var(--border)]">
                          {e.category_name ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--surface2)] text-[var(--text-secondary)]">
                              <Tag className="w-3 h-3" /> {e.category_name}
                            </span>
                          ) : <span className="text-[var(--text-subtle)] text-sm">-</span>}
                        </td>
                        <td className="py-3 px-4 border-r border-[var(--border)]">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${getMethodStyle(e.payment_method)}`}>
                            <MethodIcon className="w-3 h-3" />
                            {PAYMENT_METHODS[e.payment_method]?.label || e.payment_method}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-muted)] border-r border-[var(--border)] font-mono truncate">{e.reference || '-'}</td>
                        <td className="py-3 px-4 text-sm font-bold text-[#ef4444] border-r border-[var(--border)] text-right">
                          -{Number(e.amount).toFixed(2)} <span className="text-xs font-normal text-[var(--text-muted)]">TND</span>
                        </td>
                        <td className="py-3 px-4 text-sm text-[var(--text-subtle)] whitespace-nowrap text-center">
                          <div className="flex gap-2 justify-center">
                            <Link to={`/expenses/${e.id}/edit`} className="p-1 text-[#7c3aed] hover:bg-[#7c3aed]/10 rounded">
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button onClick={() => handleDelete(e.id, e.description)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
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
