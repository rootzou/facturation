import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Trash2, Save, AlertTriangle, Package } from 'lucide-react'

export default function StockAlerts() {
  const [alerts, setAlerts] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formProduct, setFormProduct] = useState('')
  const [formThreshold, setFormThreshold] = useState(5)
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadAlerts(); loadProducts() }, [])

  const loadAlerts = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/stock/alerts?limit=100')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setAlerts(Array.isArray(rows) ? rows : [])
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const loadProducts = async () => {
    try {
      const res = await api.get('/products?limit=200&type=product')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setProducts(Array.isArray(rows) ? rows : [])
    } catch (err) { console.error(err) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formProduct) { toast.error('Produit requis'); return }
    setSaving(true)
    try {
      await api.post('/stock/alerts', { product_id: formProduct, threshold: formThreshold })
      toast.success('Alerte creee')
      setShowForm(false)
      setFormProduct('')
      setFormThreshold(5)
      loadAlerts()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette alerte ?')) return
    try {
      await api.delete(`/stock/alerts/${id}`)
      toast.success('Alerte supprimee')
      loadAlerts()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const isTriggered = (alert) => {
    return Number(alert.stock_quantity) <= Number(alert.threshold)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Link to="/stock" className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold">Alertes de stock</h1>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--text-muted)]">{alerts.length} alerte(s) configuree(s)</span>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm !py-2">
            <Plus className="w-4 h-4" /> Nouvelle alerte
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="p-4 bg-[var(--surface2)] rounded-lg border border-[var(--border)] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Produit *</label>
                <select className="input-field" value={formProduct}
                  onChange={e => setFormProduct(e.target.value)} required>
                  <option value="">Selectionner...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (stock: {Number(p.stock_quantity ?? 0)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Seuil d'alerte *</label>
                <input type="number" min="1" className="input-field" value={formThreshold}
                  onChange={e => setFormThreshold(parseInt(e.target.value) || 1)} required />
                <p className="text-xs text-[var(--text-muted)] mt-1">Alerte quand stock &le; ce seuil</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary !py-2 text-sm">Annuler</button>
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 !py-2 text-sm">
                <Save className="w-4 h-4" /> {saving ? '...' : 'Creer'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les alertes</p>
            <button onClick={loadAlerts} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {alerts.length === 0 ? (
              <div className="text-center py-12 text-[var(--text-subtle)]">
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Aucune alerte configuree</p>
                <p className="text-sm mt-1">Ajoutez des alertes pour etre notifie quand le stock est bas</p>
              </div>
            ) : alerts.map(alert => {
              const triggered = isTriggered(alert)
              return (
                <div key={alert.id} className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
                  triggered ? 'bg-red-50 border-[#ef4444]/30' : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border2)]'
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${triggered ? 'bg-[#ef4444]/15' : 'bg-[var(--surface2)]'}`}>
                      <Package className={`w-5 h-5 ${triggered ? 'text-[#ef4444]' : 'text-[var(--text-secondary)]'}`} />
                    </div>
                    <div>
                      <p className="font-medium text-[var(--text-primary)] text-sm">{alert.product_name}</p>
                      <p className="text-xs text-[var(--text-muted)]">Ref: {alert.product_reference || '-'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-xs text-[var(--text-muted)]">Stock actuel</p>
                      <p className={`text-lg font-bold ${triggered ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
                        {Number(alert.stock_quantity ?? 0)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-[var(--text-muted)]">Seuil</p>
                      <p className="text-lg font-bold text-[var(--text-secondary)]">{alert.threshold}</p>
                    </div>
                    {triggered && (
                      <span className="px-2 py-1 badge-danger rounded-full text-xs font-bold">
                        ALERTE
                      </span>
                    )}
                    <button onClick={() => handleDelete(alert.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
