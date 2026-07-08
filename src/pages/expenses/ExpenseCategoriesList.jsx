import { useState, useEffect } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Edit, Trash2, Save, AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ExpenseCategoriesList() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { loadCategories() }, [])

  const loadCategories = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/expense-categories?limit=100')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setCategories(Array.isArray(rows) ? rows : [])
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditingId(null)
    setFormName('')
    setFormDesc('')
    setShowForm(true)
  }

  const openEdit = (cat) => {
    setEditingId(cat.id)
    setFormName(cat.name)
    setFormDesc(cat.description || '')
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formName.trim()) { toast.error('Nom requis'); return }
    setSaving(true)
    try {
      const payload = { name: formName.trim(), description: formDesc.trim() }
      if (editingId) {
        await api.post(`/expense-categories/${editingId}/edit`, payload)
        toast.success('Categorie mise a jour')
      } else {
        await api.post('/expense-categories', payload)
        toast.success('Categorie creee')
      }
      setShowForm(false)
      loadCategories()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer la categorie "${name}" ?`)) return
    try {
      await api.delete(`/expense-categories/${id}`)
      toast.success('Categorie supprimee')
      loadCategories()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/expenses')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">Categories de depenses</h1>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--text-muted)]">{categories.length} categorie(s)</span>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm !py-2">
            <Plus className="w-4 h-4" /> Nouvelle categorie
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="p-4 bg-[var(--surface2)] rounded-lg border border-[var(--border)] space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Nom *</label>
              <input className="input-field" value={formName}
                onChange={e => setFormName(e.target.value)} placeholder="Ex: Fournitures" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea className="input-field" rows="2" value={formDesc}
                onChange={e => setFormDesc(e.target.value)} placeholder="Description optionnelle" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary !py-2 text-sm">Annuler</button>
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 !py-2 text-sm">
                <Save className="w-4 h-4" /> {saving ? '...' : (editingId ? 'Mettre a jour' : 'Creer')}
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
            <p className="text-sm mt-1">Impossible de charger les categories</p>
            <button onClick={loadCategories} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {categories.length === 0 ? (
              <p className="text-center text-[var(--text-subtle)] py-8">Aucune categorie</p>
            ) : categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-3 bg-[var(--surface)] border border-[var(--border)] rounded-lg hover:border-[var(--border2)] transition-colors">
                <div>
                  <p className="font-medium text-[var(--text-primary)] text-sm">{cat.name}</p>
                  {cat.description && <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.description}</p>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(cat)} className="p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface2)] rounded transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(cat.id, cat.name)} className="p-1.5 text-red-400 hover:bg-red-50 rounded transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
