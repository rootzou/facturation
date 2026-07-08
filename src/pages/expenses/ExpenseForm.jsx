import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react'
import { PAYMENT_METHODS } from '../../utils/constants'

export default function ExpenseForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState([])

  const [form, setForm] = useState({
    category_id: '',
    description: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    payment_method: 'cash',
    reference: '',
    notes: '',
  })

  useEffect(() => {
    loadCategories()
    if (isEdit) {
      api.get(`/expenses/${id}`).then(res => {
        const e = res.data
        setForm({
          category_id: e.category_id || '',
          description: e.description || '',
          amount: e.amount || '',
          expense_date: e.expense_date || '',
          payment_method: e.payment_method || 'cash',
          reference: e.reference || '',
          notes: e.notes || '',
        })
      }).catch(() => { setError('Depense introuvable'); toast.error('Depense introuvable') })
        .finally(() => setLoading(false))
    }
  }, [id])

  const loadCategories = async () => {
    try {
      const res = await api.get('/expense-categories?limit=100')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setCategories(Array.isArray(rows) ? rows : [])
    } catch (err) { const message = err?.message || 'Erreur'; setError(message); toast.error(message) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.description) { toast.error('Description requise'); return }
    if (!form.amount || parseFloat(form.amount) <= 0) { toast.error('Montant invalide'); return }
    if (!form.expense_date) { toast.error('Date requise'); return }

    setSaving(true)
    try {
      const payload = {
        ...form,
        category_id: form.category_id || null,
        amount: parseFloat(form.amount),
      }
      if (isEdit) {
        await api.post(`/expenses/${id}/edit`, payload)
        toast.success('Depense mise a jour')
      } else {
        await api.post('/expenses', payload)
        toast.success('Depense enregistree')
      }
      navigate('/expenses')
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/expenses')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Depense</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger la depense</p>
            <button onClick={() => window.location.reload()} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/expenses')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Modifier' : 'Nouvelle'} depense</h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Description *</label>
          <input
            className="input-field"
            placeholder="Ex: Achat fournitures de bureau"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Montant (TND) *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              className="input-field"
              value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date *</label>
            <input
              type="date"
              className="input-field"
              value={form.expense_date}
              onChange={e => setForm({ ...form, expense_date: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Categorie</label>
            <select
              className="input-field"
              value={form.category_id}
              onChange={e => setForm({ ...form, category_id: e.target.value })}
            >
              <option value="">Sans categorie</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Mode de paiement</label>
            <select
              className="input-field"
              value={form.payment_method}
              onChange={e => setForm({ ...form, payment_method: e.target.value })}
            >
              {Object.entries(PAYMENT_METHODS).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Reference</label>
          <input
            className="input-field"
            placeholder="Numero de facture fournisseur, reference..."
            value={form.reference}
            onChange={e => setForm({ ...form, reference: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Notes</label>
          <textarea
            className="input-field"
            rows="2"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/expenses')} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : (isEdit ? 'Mettre a jour' : 'Enregistrer')}
          </button>
        </div>
      </form>
    </div>
  )
}
