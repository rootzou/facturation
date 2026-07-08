import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react'

export default function ContactForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedClientId = searchParams.get('client_id')
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [clients, setClients] = useState([])

  const [form, setForm] = useState({
    client_id: preselectedClientId || '',
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    position: '',
    is_primary: false,
    notes: '',
  })

  useEffect(() => {
    loadClients()
    if (isEdit) {
      api.get(`/contacts/${id}`).then(res => {
        const c = res.data
        setForm({
          client_id: c.client_id || '',
          firstname: c.firstname || '',
          lastname: c.lastname || '',
          email: c.email || '',
          phone: c.phone || '',
          position: c.position || '',
          is_primary: c.is_primary == 1,
          notes: c.notes || '',
        })
      }).catch(() => { setError('Contact introuvable'); toast.error('Contact introuvable') })
        .finally(() => setLoading(false))
    }
  }, [id])

  const loadClients = async () => {
    try {
      const res = await api.get('/clients?limit=200')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setClients(Array.isArray(rows) ? rows : [])
    } catch (err) {
      const message = err?.message || 'Erreur de chargement des clients'
      setError(message)
      toast.error(message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.firstname) { toast.error('Prenom requis'); return }
    if (!form.lastname) { toast.error('Nom requis'); return }
    setSaving(true)
    try {
      const payload = { ...form, is_primary: form.is_primary ? 1 : 0 }
      if (isEdit) {
        await api.post(`/contacts/${id}/edit`, payload)
        toast.success('Contact mis a jour')
      } else {
        await api.post('/contacts', payload)
        toast.success('Contact cree')
      }
      navigate('/contacts')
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
          <button onClick={() => navigate('/contacts')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Contact</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger le formulaire</p>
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
        <button onClick={() => navigate('/contacts')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Modifier' : 'Nouveau'} contact</h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Client lie</label>
          <select
            className="input-field"
            value={form.client_id}
            onChange={e => setForm({ ...form, client_id: e.target.value })}
          >
            <option value="">Aucun client</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>
                {c.firstname || c.lastname ? `${c.firstname || ''} ${c.lastname || ''}`.trim() : c.company_name}
                {c.company_name && c.firstname ? ` (${c.company_name})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Prenom *</label>
            <input
              className="input-field"
              value={form.firstname}
              onChange={e => setForm({ ...form, firstname: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nom *</label>
            <input
              className="input-field"
              value={form.lastname}
              onChange={e => setForm({ ...form, lastname: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              className="input-field"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Telephone</label>
            <input
              className="input-field"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Poste / Fonction</label>
          <input
            className="input-field"
            value={form.position}
            onChange={e => setForm({ ...form, position: e.target.value })}
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_primary"
            className="w-4 h-4 text-[#7c3aed] border-[var(--border2)] rounded focus:ring-[#7c3aed]"
            checked={form.is_primary}
            onChange={e => setForm({ ...form, is_primary: e.target.checked })}
          />
          <label htmlFor="is_primary" className="text-sm font-medium text-[var(--text-secondary)]">
            Contact principal
          </label>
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

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/contacts')} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : (isEdit ? 'Mettre a jour' : 'Creer')}
          </button>
        </div>
      </form>
    </div>
  )
}
