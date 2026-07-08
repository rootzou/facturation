import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Package, AlertTriangle, XCircle, CheckCircle, ArrowRight, Bell } from 'lucide-react'

export default function StockDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { loadDashboard() }, [])

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/stock/dashboard')
      const payload = res?.data ?? res
      setStats(payload?.data ?? payload)
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Gestion du stock</h1>
          <button onClick={loadDashboard} className="btn-secondary text-sm">
            Reessayer
          </button>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les donnees du stock</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestion du stock</h1>
        <div className="flex gap-2">
          <Link to="/stock/movements" className="btn-secondary flex items-center gap-2 text-sm">
            <ArrowRight className="w-4 h-4" /> Mouvements
          </Link>
          <Link to="/stock/alerts" className="btn-secondary flex items-center gap-2 text-sm">
            <Bell className="w-4 h-4" /> Alertes
            {stats && stats.active_alerts > 0 && (
              <span className="ml-1 px-1.5 py-0.5 badge-danger rounded-full text-xs font-bold">
                {stats.active_alerts}
              </span>
            )}
          </Link>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <div className="p-3 bg-[#3b82f6]/10 rounded-xl mx-auto w-fit mb-3">
              <Package className="w-8 h-8 text-[#7c3aed]" />
            </div>
            <p className="text-3xl font-bold text-[var(--text-primary)]">{stats.total_products}</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">Total produits</p>
          </div>

          <div className="card text-center">
            <div className="p-3 bg-green-50 rounded-xl mx-auto w-fit mb-3">
              <CheckCircle className="w-8 h-8 text-[#10b981]" />
            </div>
            <p className="text-3xl font-bold text-[#10b981]">{stats.in_stock}</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">En stock</p>
          </div>

          <div className="card text-center">
            <div className="p-3 bg-yellow-50 rounded-xl mx-auto w-fit mb-3">
              <AlertTriangle className="w-8 h-8 text-[#f59e0b]" />
            </div>
            <p className="text-3xl font-bold text-[#f59e0b]">{stats.low_stock}</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">Stock faible</p>
          </div>

          <div className="card text-center">
            <div className="p-3 bg-red-50 rounded-xl mx-auto w-fit mb-3">
              <XCircle className="w-8 h-8 text-[#ef4444]" />
            </div>
            <p className="text-3xl font-bold text-[#ef4444]">{stats.out_of_stock}</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">Rupture</p>
          </div>
        </div>
      )}

      {stats && stats.alerts && stats.alerts.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            Alertes de stock actives
          </h3>
          <div className="space-y-2">
            {stats.alerts.map(alert => (
              <div key={alert.id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  <div>
                    <p className="font-medium text-sm text-[var(--text-primary)]">{alert.product_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">Ref: {alert.product_reference || '-'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-yellow-700">
                    {Number(alert.stock_quantity)} restant(s)
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">Seuil: {alert.threshold}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/products" className="card hover:border-[var(--border2)] hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3)] transition-all cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#3b82f6]/10 rounded-xl group-hover:bg-[#3b82f6]/20 transition-colors">
              <Package className="w-6 h-6 text-[#7c3aed]" />
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Catalogue produits</h3>
              <p className="text-sm text-[var(--text-muted)]">Gerer les produits et quantites</p>
            </div>
          </div>
        </Link>

        <Link to="/stock/movements" className="card hover:border-blue-300 hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3)] transition-all cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors">
              <ArrowRight className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Mouvements de stock</h3>
              <p className="text-sm text-[var(--text-muted)]">Historique des entrees et sorties</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}
