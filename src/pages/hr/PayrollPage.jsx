import { useState, useEffect } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Calculator, CheckCircle, AlertTriangle } from 'lucide-react'

export default function PayrollPage() {
  const [payroll, setPayroll] = useState([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0]
  })
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => { loadPayroll() }, [currentPage, pageSize])

  const loadPayroll = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const res = await api.get(`/payroll?limit=${pageSize}&offset=${offset}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setPayroll(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) { const message = err?.message || 'Erreur de chargement'; setError(message); toast.error(message) }
    finally { setLoading(false) }
  }

  const handleCalculate = async () => {
    try {
      await api.post('/payroll/calculate', { period_start: period.start, period_end: period.end })
      toast.success('Paie calculee')
      loadPayroll()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const handleMarkPaid = async (id) => {
    try {
      await api.put(`/payroll/mark_paid/${id}`)
      toast.success('Paie marquee comme payee')
      loadPayroll()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const statusColor = { draft: 'badge-gray', calculated: 'badge-warning', paid: 'badge-success' }
  const statusLabel = { draft: 'Brouillon', calculated: 'Calcule', paid: 'Payee' }

  const totalNet = payroll.reduce((s, p) => s + Number(p.net_salary), 0)
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  if (loading) return <LoadingSpinner size="lg" />
  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Paie</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les fiches de paie</p>
            <button onClick={loadPayroll} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Paie</h1>
        <div className="flex items-center gap-3">
          <input type="date" className="input-field w-40 text-sm" value={period.start} onChange={e => setPeriod({ ...period, start: e.target.value })} />
          <input type="date" className="input-field w-40 text-sm" value={period.end} onChange={e => setPeriod({ ...period, end: e.target.value })} />
          <button onClick={handleCalculate} className="btn-primary flex items-center gap-2">
            <Calculator className="w-4 h-4" /> Calculer
          </button>
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Fiches de paie</h3>
          <p className="text-lg font-bold text-[#7c3aed]">{totalNet.toLocaleString()} TND</p>
        </div>

        {payroll.length === 0 ? (
          <p className="text-[var(--text-subtle)] text-center py-8">Aucune fiche de paie. Cliquez sur "Calculer" pour generer.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-[var(--text-muted)]">
                  <th className="pb-3">Employe</th>
                  <th className="pb-3">Poste</th>
                  <th className="pb-3 text-right">Salaire base</th>
                  <th className="pb-3 text-right">CNSS</th>
                  <th className="pb-3 text-right">Taxe</th>
                  <th className="pb-3 text-right">Net</th>
                  <th className="pb-3">Statut</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payroll.map(p => (
                  <tr key={p.id} className="border-b border-[var(--border)]">
                    <td className="py-3 font-medium">{p.firstname} {p.lastname}</td>
                    <td className="py-3 text-sm">{p.position}</td>
                    <td className="py-3 text-right">{Number(p.base_salary).toLocaleString()}</td>
                    <td className="py-3 text-right">{Number(p.social_security).toLocaleString()}</td>
                    <td className="py-3 text-right">{Number(p.tax).toLocaleString()}</td>
                    <td className="py-3 text-right font-medium">{Number(p.net_salary).toLocaleString()}</td>
                    <td className="py-3"><span className={statusColor[p.status]}>{statusLabel[p.status]}</span></td>
                    <td className="py-3">
                      {p.status === 'calculated' && (
                        <button onClick={() => handleMarkPaid(p.id)} className="btn-primary text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Paye
                        </button>
                      )}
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
