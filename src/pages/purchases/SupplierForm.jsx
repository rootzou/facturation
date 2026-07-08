import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react'

export default function SupplierForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', email: '', phone: '', mobile: '', address: '',
    city: '', postal_code: '', country: 'Tunisie',
    tax_id: '', registration_number: '', notes: ''
  })

  useEffect(() => {
    if (isEdit) {
      api.get(`/suppliers/${id}`).then(res => {
        const s = res.data
        setForm({
          name: s.name || '', email: s.email || '', phone: s.phone || '',
          mobile: s.mobile || '', address: s.address || '',
          city: s.city || '', postal_code: s.postal_code || '',
          country: s.country || 'Tunisie', tax_id: s.tax_id || '',
          registration_number: s.registration_number || '', notes: s.notes || ''
        })
      }).catch(() => { setError('Fournisseur introuvable'); toast.error('Fournisseur introuvable') })
        .finally(() => setLoading(false))
    }
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) { toast.error('Nom requis'); return }
    setSaving(true)
    try {
      if (isEdit) {
        await api.post(`/suppliers/${id}/edit`, form)
        toast.success('Fournisseur mis à jour')
      } else {
        await api.post('/suppliers', form)
        toast.success('Fournisseur créé')
      }
      navigate('/suppliers')
    } catch (err) { toast.error(err?.message || 'Erreur') }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/suppliers')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Fournisseur</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger le fournisseur</p>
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
        <button onClick={() => navigate('/suppliers')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Modifier' : 'Nouveau'} fournisseur</h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nom *</label>
          <input className="input-field" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" className="input-field" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Téléphone</label>
            <input className="input-field" value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Mobile</label>
            <input className="input-field" value={form.mobile}
              onChange={e => setForm({ ...form, mobile: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Matricule fiscal</label>
            <input className="input-field" value={form.tax_id}
              onChange={e => setForm({ ...form, tax_id: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Adresse</label>
          <textarea className="input-field" rows="2" value={form.address}
            onChange={e => setForm({ ...form, address: e.target.value })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Ville</label>
            <input className="input-field" value={form.city}
              onChange={e => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Code postal</label>
            <input className="input-field" value={form.postal_code}
              onChange={e => setForm({ ...form, postal_code: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Pays</label>
            <input className="input-field" value={form.country}
              onChange={e => setForm({ ...form, country: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Registre de commerce</label>
            <input className="input-field" value={form.registration_number}
              onChange={e => setForm({ ...form, registration_number: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Notes</label>
          <textarea className="input-field" rows="2" value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/suppliers')} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : (isEdit ? 'Mettre à jour' : 'Créer')}
          </button>
        </div>
      </form>
    </div>
  )
}
