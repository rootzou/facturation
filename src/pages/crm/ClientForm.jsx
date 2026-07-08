import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function ClientForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    type: 'individual', firstname: '', lastname: '', company_name: '',
    email: '', phone: '', mobile: '', address: '', city: '', postal_code: '',
    country: 'Tunisie', tax_id: '', notes: ''
  })

  useEffect(() => {
    if (isEdit) {
      api.get(`/clients/${id}`).then(res => {
        const c = res.data
        setForm({
          type: c.type, firstname: c.firstname, lastname: c.lastname, company_name: c.company_name || '',
          email: c.email || '', phone: c.phone || '', mobile: c.mobile || '',
          address: c.address || '', city: c.city || '', postal_code: c.postal_code || '',
          country: c.country || 'Tunisie', tax_id: c.tax_id || '', notes: c.notes || ''
        })
      }).catch(() => { setError('Client introuvable'); toast.error('Client introuvable') })
        .finally(() => setLoading(false))
    }
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.firstname && !form.company_name) { toast.error('Nom ou société requis'); return }
    try {
      if (isEdit) {
        await api.post(`/clients/${id}/edit`, form)
        toast.success('Client mis à jour')
      } else {
        await api.post('/clients', form)
        toast.success('Client créé')
      }
      navigate('/clients')
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  if (loading) return <LoadingSpinner size="lg" />
  if (error) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/clients')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Client</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger le client</p>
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
        <button onClick={() => navigate('/clients')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Modifier' : 'Nouveau'} client</h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Type</label>
          <div className="flex gap-3">
            <label className="flex items-center gap-2">
              <input type="radio" value="individual" checked={form.type === 'individual'}
                onChange={e => setForm({ ...form, type: e.target.value })} /> Particulier
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" value="company" checked={form.type === 'company'}
                onChange={e => setForm({ ...form, type: e.target.value })} /> Société
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Prénom</label>
            <input className="input-field" value={form.firstname} onChange={e => setForm({ ...form, firstname: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nom</label>
            <input className="input-field" value={form.lastname} onChange={e => setForm({ ...form, lastname: e.target.value })} />
          </div>
        </div>

        {form.type === 'company' && (
          <div>
            <label className="block text-sm font-medium mb-1">Raison sociale</label>
            <input className="input-field" value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Téléphone</label>
            <input className="input-field" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Adresse</label>
          <textarea className="input-field" rows="2" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Ville</label>
            <input className="input-field" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Code postal</label>
            <input className="input-field" value={form.postal_code} onChange={e => setForm({ ...form, postal_code: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Pays</label>
            <input className="input-field" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Matricule fiscal</label>
            <input className="input-field" value={form.tax_id} onChange={e => setForm({ ...form, tax_id: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Mobile</label>
            <input className="input-field" value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Notes</label>
          <textarea className="input-field" rows="2" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/clients')} className="btn-secondary">Annuler</button>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {isEdit ? 'Mettre à jour' : 'Créer'}
          </button>
        </div>
      </form>
    </div>
  )
}
