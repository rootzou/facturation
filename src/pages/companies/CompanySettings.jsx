import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Save, Building2, AlertTriangle } from 'lucide-react'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function CompanySettings() {
  const { company, loadUser } = useAuth()
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '', tax_id: '', currency: 'TND', timezone: 'Africa/Tunis'
  })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (company) {
      api.get(`/companies/${company.id}`).then(res => {
        const c = res.data
        setForm({
          name: c.name || '', email: c.email || '', phone: c.phone || '',
          address: c.address || '', tax_id: c.tax_id || '',
          currency: c.currency || 'TND', timezone: c.timezone || 'Africa/Tunis'
        })
      }).catch(err => { const m = err?.message || 'Erreur'; setError(m); toast.error(m) })
      .finally(() => setLoading(false))
    } else { setLoading(false) }
  }, [company])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!company) return
    setSaving(true)
    try {
      await api.post(`/companies/${company.id}/edit`, form)
      toast.success('Paramètres mis à jour')
      await loadUser()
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
        <div className="flex items-center gap-3">
          <Building2 className="w-6 h-6 text-[var(--text-subtle)]" />
          <h1 className="text-2xl font-bold">Paramètres</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les paramètres</p>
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
      <div className="flex items-center gap-3">
        <Building2 className="w-6 h-6 text-[var(--text-muted)]" />
        <h1 className="text-2xl font-bold">Paramètres entreprise</h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nom de l'entreprise</label>
          <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        </div>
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
            <label className="block text-sm font-medium mb-1">Matricule fiscal</label>
            <input className="input-field" value={form.tax_id} onChange={e => setForm({ ...form, tax_id: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Devise</label>
            <select className="input-field" value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
              <option value="TND">TND</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Fuseau horaire</label>
            <select className="input-field" value={form.timezone} onChange={e => setForm({ ...form, timezone: e.target.value })}>
              <option value="Africa/Tunis">Africa/Tunis</option>
              <option value="Europe/Paris">Europe/Paris</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  )
}
