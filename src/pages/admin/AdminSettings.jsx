import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { AlertTriangle, Save, Loader2, Building2, Landmark } from 'lucide-react'

export default function AdminSettings() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '',
    bank_name: '', bank_iban: '', bank_bic: '', bank_holder: '',
    currency: 'TND', timezone: 'Africa/Tunis', locale: 'fr_FR',
  })

  useEffect(() => { loadSettings() }, [])

  const loadSettings = async () => {
    try {
      const res = await api.get('/admin/settings')
      const d = res?.data ?? res
      if (d) setForm(f => ({ ...f, ...d }))
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.put('/admin/settings/update', form)
      toast.success('Parametres mis a jour')
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  if (!user || user.role !== 'super_admin') {
    return <div className="text-center py-12"><AlertTriangle className="w-12 h-12 mx-auto mb-3 text-amber-400" /><p className="font-medium">Acces reserve</p></div>
  }

  if (loading) return <LoadingSpinner size="lg" />

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Parametres generaux</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
            <Building2 className="w-5 h-5 text-[var(--text-muted)]" />
            <h2 className="font-semibold">Plateforme</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Nom</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div><label className="block text-sm font-medium mb-1">Email</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">Telephone</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
          <div><label className="block text-sm font-medium mb-1">Adresse</label><textarea className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none resize-none" rows="2" value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-sm font-medium mb-1">Devise</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.currency} onChange={e => setForm({...form, currency: e.target.value})} /></div>
            <div><label className="block text-sm font-medium mb-1">Timezone</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.timezone} onChange={e => setForm({...form, timezone: e.target.value})} /></div>
            <div><label className="block text-sm font-medium mb-1">Locale</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.locale} onChange={e => setForm({...form, locale: e.target.value})} /></div>
          </div>
        </div>

        <div className="card space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
            <Landmark className="w-5 h-5 text-[var(--text-muted)]" />
            <h2 className="font-semibold">Coordonnees bancaires</h2>
            <span className="text-xs text-[var(--text-subtle)]">(pour les virements clients)</span>
          </div>
          <div><label className="block text-sm font-medium mb-1">Beneficiaire</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.bank_holder} onChange={e => setForm({...form, bank_holder: e.target.value})} /></div>
          <div><label className="block text-sm font-medium mb-1">Banque</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.bank_name} onChange={e => setForm({...form, bank_name: e.target.value})} /></div>
          <div><label className="block text-sm font-medium mb-1">IBAN</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none font-mono" value={form.bank_iban} onChange={e => setForm({...form, bank_iban: e.target.value})} /></div>
          <div><label className="block text-sm font-medium mb-1">BIC/SWIFT</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none font-mono" value={form.bank_bic} onChange={e => setForm({...form, bank_bic: e.target.value})} /></div>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 px-6">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Enregistrement...' : 'Enregistrer les parametres'}
        </button>
      </div>
    </div>
  )
}
