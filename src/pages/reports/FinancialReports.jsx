import { useState, useEffect } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { TrendingUp, TrendingDown, DollarSign, Users, FileText, Download, Calendar, AlertTriangle } from 'lucide-react'

const MONTHS = ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aou', 'Sep', 'Oct', 'Nov', 'Dec']
const TABS = [
  { key: 'revenue', label: 'Revenus', icon: TrendingUp },
  { key: 'unpaid', label: 'Impayes', icon: FileText },
  { key: 'top-clients', label: 'Top Clients', icon: Users },
  { key: 'profit-loss', label: 'Resultat', icon: DollarSign },
]

export default function FinancialReports() {
  const [activeTab, setActiveTab] = useState('revenue')
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [revenue, setRevenue] = useState(null)
  const [unpaid, setUnpaid] = useState(null)
  const [topClients, setTopClients] = useState(null)
  const [profitLoss, setProfitLoss] = useState(null)

  useEffect(() => { loadTab() }, [activeTab, year])

  const loadTab = async () => {
    setLoading(true)
    setError('')
    try {
      switch (activeTab) {
        case 'revenue': await loadRevenue(); break
        case 'unpaid': await loadUnpaid(); break
        case 'top-clients': await loadTopClients(); break
        case 'profit-loss': await loadProfitLoss(); break
      }
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const loadRevenue = async () => {
    const res = await api.get(`/reports/revenue?year=${year}&type=sale`)
    const payload = res?.data ?? res
    setRevenue(payload?.data ?? payload)
  }

  const loadUnpaid = async () => {
    const res = await api.get('/reports/unpaid')
    const payload = res?.data ?? res
    setUnpaid(payload?.data ?? payload)
  }

  const loadTopClients = async () => {
    const res = await api.get(`/reports/top-clients?year=${year}&limit=10`)
    const payload = res?.data ?? res
    setTopClients(payload?.data ?? payload)
  }

  const loadProfitLoss = async () => {
    const res = await api.get(`/reports/profit-loss?year=${year}`)
    const payload = res?.data ?? res
    setProfitLoss(payload?.data ?? payload)
  }

  const handleExport = async () => {
    try {
      const res = await api.get(`/reports/export?type=${activeTab === 'unpaid' ? 'unpaid' : activeTab === 'profit-loss' ? 'revenue' : 'revenue'}&year=${year}`)
      const payload = res?.data ?? res
      const data = payload?.data?.data ?? payload?.data ?? []
      if (!data.length) { toast.error('Aucune donnee a exporter'); return }

      const headers = Object.keys(data[0])
      const csv = [headers.join(';'), ...data.map(row => headers.map(h => `"${String(row[h] || '').replace(/"/g, '""')}"`).join(';'))].join('\n')

      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `rapport_${activeTab}_${year}.csv`
      link.click()
      URL.revokeObjectURL(url)
      toast.success('Export CSV genere')
    } catch (err) {
      toast.error('Erreur export')
    }
  }

  const formatAmount = (val) => Number(val || 0).toLocaleString('fr-FN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const maxBarHeight = 200
  const getMaxValue = (data, field) => Math.max(...data.map(d => Number(d[field] || 0)), 1)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Rapports financiers</h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--text-subtle)]" />
            <select className="py-2 px-3 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] focus:ring-2 focus:ring-[#7c3aed] outline-none"
              value={year} onChange={e => setYear(Number(e.target.value))}>
              {[...Array(5)].map((_, i) => (
                <option key={i} value={new Date().getFullYear() - i}>{new Date().getFullYear() - i}</option>
              ))}
            </select>
          </div>
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-sm !py-2">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-[var(--surface)] rounded-xl shadow border border-[var(--border)]">
        <div className="flex border-b border-[var(--border)]">
          {TABS.map(tab => {
            const Icon = tab.icon
            return (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab.key
                    ? 'border-blue-600 text-[#7c3aed] bg-blue-50/50'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface2)]'
                }`}>
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="p-6">
          {loading ? (
            <LoadingSpinner />
          ) : error ? (
            <div className="text-center py-12 text-[var(--text-muted)]">
              <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
              <p className="font-medium text-[var(--text-secondary)]">{error}</p>
              <p className="text-sm mt-1">Impossible de charger les rapports</p>
              <button onClick={loadTab} className="btn-secondary mt-4 text-sm">
                Reessayer
              </button>
            </div>
          ) : (
            <>
              {/* Tab: Revenue */}
              {activeTab === 'revenue' && revenue && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-center">
                      <p className="text-xs text-[var(--text-muted)] mb-1">CA total {year}</p>
                      <p className="text-2xl font-bold text-blue-700">{formatAmount(revenue.yearly?.total)} TND</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-xl border border-green-100 text-center">
                      <p className="text-xs text-[var(--text-muted)] mb-1">Encaisse</p>
                      <p className="text-2xl font-bold text-green-700">{formatAmount(revenue.yearly?.paid)} TND</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-center">
                      <p className="text-xs text-[var(--text-muted)] mb-1">Nombre factures</p>
                      <p className="text-2xl font-bold text-purple-700">{revenue.yearly?.count || 0}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-4">Revenus mensuels</h3>
                    <div className="flex items-end gap-2 h-56 border-b border-[var(--border)] pb-2">
                      {MONTHS.map((month, idx) => {
                        const m = idx + 1
                        const monthData = revenue.monthly?.find(d => d.month == m)
                        const total = Number(monthData?.total || 0)
                        const max = getMaxValue(revenue.monthly || [], 'total')
                        const height = total > 0 ? Math.max((total / max) * maxBarHeight, 8) : 0
                        return (
                          <div key={m} className="flex-1 flex flex-col items-center gap-1">
                            <span className="text-[10px] text-[var(--text-muted)] font-medium">{total > 0 ? formatAmount(total) : ''}</span>
                            <div className="w-full flex justify-center">
                              <div className="w-full max-w-[40px] bg-blue-500 rounded-t-md transition-all duration-300"
                                style={{ height: `${height}px`, minHeight: height > 0 ? '8px' : '0px' }} />
                            </div>
                            <span className="text-[10px] text-[var(--text-subtle)] mt-1">{month}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Unpaid */}
              {activeTab === 'unpaid' && unpaid && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-red-50 rounded-xl border border-red-100 text-center">
                      <p className="text-xs text-[var(--text-muted)] mb-1">Nombre impayes</p>
                      <p className="text-2xl font-bold text-red-700">{unpaid.count || 0}</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 text-center">
                      <p className="text-xs text-[var(--text-muted)] mb-1">Total impaye</p>
                      <p className="text-2xl font-bold text-orange-700">{formatAmount(unpaid.total_unpaid)} TND</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-left text-xs font-semibold text-[var(--text-muted)] uppercase">
                          <th className="pb-2">Facture</th>
                          <th className="pb-2">Client</th>
                          <th className="pb-2">Echeance</th>
                          <th className="pb-2 text-right">Total</th>
                          <th className="pb-2 text-right">Paye</th>
                          <th className="pb-2 text-right">Reste</th>
                          <th className="pb-2">Statut</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(unpaid.invoices || []).map(inv => (
                          <tr key={inv.id} className="border-b border-[var(--border)] hover:bg-[var(--surface2)]">
                            <td className="py-2.5 text-sm font-medium text-[#7c3aed]">{inv.number}</td>
                            <td className="py-2.5 text-sm text-[var(--text-secondary)]">
                              {inv.client_firstname || inv.client_lastname
                                ? `${inv.client_firstname || ''} ${inv.client_lastname || ''}`.trim()
                                : inv.client_company || inv.supplier_name || 'N/A'}
                            </td>
                            <td className="py-2.5 text-sm text-[var(--text-secondary)]">{inv.due_date}</td>
                            <td className="py-2.5 text-sm text-right font-medium">{formatAmount(inv.total)} TND</td>
                            <td className="py-2.5 text-sm text-right text-[#10b981]">{formatAmount(inv.amount_paid)} TND</td>
                            <td className="py-2.5 text-sm text-right font-bold text-[#ef4444]">{formatAmount(inv.remaining)} TND</td>
                            <td className="py-2.5">
                              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                inv.status === 'overdue' ? 'badge-danger' : 'badge-warning'
                              }`}>
                                {inv.status === 'overdue' ? 'En retard' : 'En attente'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab: Top Clients */}
              {activeTab === 'top-clients' && topClients && (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-left text-xs font-semibold text-[var(--text-muted)] uppercase">
                          <th className="pb-2">#</th>
                          <th className="pb-2">Client</th>
                          <th className="pb-2 text-center">Factures</th>
                          <th className="pb-2 text-right">CA total</th>
                          <th className="pb-2">Part</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(topClients.clients || []).map((c, idx) => {
                          const totalAll = topClients.clients.reduce((sum, x) => sum + Number(x.total_revenue || 0), 0)
                          const pct = totalAll > 0 ? ((Number(c.total_revenue) / totalAll) * 100) : 0
                          return (
                            <tr key={c.id} className="border-b border-[var(--border)] hover:bg-[var(--surface2)]">
                              <td className="py-2.5 text-sm font-bold text-[var(--text-subtle)]">{idx + 1}</td>
                              <td className="py-2.5 text-sm font-medium text-[var(--text-primary)]">
                                {c.firstname || c.lastname
                                  ? `${c.firstname || ''} ${c.lastname || ''}`.trim()
                                  : c.company_name || 'N/A'}
                              </td>
                              <td className="py-2.5 text-sm text-center text-[var(--text-secondary)]">{c.invoice_count}</td>
                              <td className="py-2.5 text-sm text-right font-bold text-[var(--text-primary)]">{formatAmount(c.total_revenue)} TND</td>
                              <td className="py-2.5">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-2 bg-[var(--surface2)] rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                                  </div>
                                  <span className="text-xs text-[var(--text-muted)] w-10 text-right">{pct.toFixed(1)}%</span>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab: Profit/Loss */}
              {activeTab === 'profit-loss' && profitLoss && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-center">
                      <p className="text-xs text-[var(--text-muted)] mb-1">Revenus</p>
                      <p className="text-2xl font-bold text-blue-700">{formatAmount(profitLoss.total_revenue)} TND</p>
                    </div>
                    <div className="p-4 bg-red-50 rounded-xl border border-red-100 text-center">
                      <p className="text-xs text-[var(--text-muted)] mb-1">Depenses</p>
                      <p className="text-2xl font-bold text-red-700">{formatAmount(profitLoss.total_expenses)} TND</p>
                    </div>
                    <div className={`p-4 rounded-xl border text-center ${profitLoss.total_profit >= 0 ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
                      <p className="text-xs text-[var(--text-muted)] mb-1">Resultat</p>
                      <p className={`text-2xl font-bold ${profitLoss.total_profit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                        {formatAmount(profitLoss.total_profit)} TND
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-4">Resultat mensuel</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-[var(--border)] text-left text-xs font-semibold text-[var(--text-muted)] uppercase">
                            <th className="pb-2">Mois</th>
                            <th className="pb-2 text-right">Revenus</th>
                            <th className="pb-2 text-right">Depenses</th>
                            <th className="pb-2 text-right">Resultat</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(profitLoss.monthly || []).map(m => (
                            <tr key={m.month} className="border-b border-[var(--border)]">
                              <td className="py-2 text-sm font-medium text-[var(--text-secondary)]">{MONTHS[m.month - 1]}</td>
                              <td className="py-2 text-sm text-right text-[#7c3aed] font-medium">{formatAmount(m.revenue)} TND</td>
                              <td className="py-2 text-sm text-right text-[#ef4444] font-medium">{formatAmount(m.expenses)} TND</td>
                              <td className={`py-2 text-sm text-right font-bold ${m.profit >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
                                {formatAmount(m.profit)} TND
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-[var(--border)] font-bold">
                            <td className="py-2 text-sm">TOTAL</td>
                            <td className="py-2 text-sm text-right text-blue-700">{formatAmount(profitLoss.total_revenue)} TND</td>
                            <td className="py-2 text-sm text-right text-red-700">{formatAmount(profitLoss.total_expenses)} TND</td>
                            <td className={`py-2 text-sm text-right ${profitLoss.total_profit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                              {formatAmount(profitLoss.total_profit)} TND
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
