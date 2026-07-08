import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Flag, AlertTriangle, Plus, ToggleLeft, ToggleRight, Globe, Building2, Shield } from 'lucide-react'

const TARGET_LABELS = { global: 'Global', company: 'Societe', plan: 'Plan' }
const TARGET_ICONS = { global: Globe, company: Building2, plan: Shield }

export default function AdminFeatureFlags() {
  const { user } = useAuth()
  const [flags, setFlags] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [targetType, setTargetType] = useState('global')
  const [targetId, setTargetId] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ code: '', name: '', description: '', enabled: 1, target_type: 'global', target_id: '0' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [targetType, targetId])

  const load = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ target_type: targetType })
      if (targetId) params.set('target_id', targetId)
      const res = await api.get(`/admin/feature-flags?${params.toString()}`)
      const payload = res?.data ?? res
      setFlags(Array.isArray(payload) ? payload : [])
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const toggleFlag = async (id) => {
    try {
      const res = await api.post(`/admin/feature-flags/${id}/toggle`)
      const msg = res?.data?.enabled ? 'Fonctionnalite activee' : 'Fonctionnalite desactivee'
      toast.success(msg)
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.code || !form.name) return toast.error('Code et nom requis')
    setSaving(true)
    try {
      await api.post('/admin/feature-flags/create', form)
      toast.success('Flag cree')
      setShowModal(false)
      setForm({ code: '', name: '', description: '', enabled: 1, target_type: 'global', target_id: '0' })
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  if (!user || user.role !== 'super_admin') {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-amber-400" />
        <p className="font-medium text-[var(--text-secondary)]">Acces reserve au super administrateur</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Feature flags</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau flag
        </button>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        {['global', 'company', 'plan'].map(t => (
          <button key={t} onClick={() => { setTargetType(t); setTargetId('') }}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${targetType === t ? 'bg-[#7c3aed] text-white' : 'bg-[var(--surface2)] text-[var(--text-muted)] hover:bg-[var(--hover-bg)]'}`}>
            {t === 'global' ? <Globe className="w-4 h-4" /> : t === 'company' ? <Building2 className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
            {TARGET_LABELS[t]}
          </button>
        ))}
        {targetType !== 'global' && (
          <input className="input w-24" type="number" placeholder="ID" value={targetId} onChange={e => setTargetId(e.target.value)} />
        )}
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <button onClick={load} className="btn-secondary mt-4 text-sm">Reessayer</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Code</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Nom</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Description</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Cible</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Etat</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {flags.length === 0 ? (
                  <tr><td colSpan="6" className="py-12 text-center text-[var(--text-subtle)]">Aucun flag</td></tr>
                ) : flags.map(f => (
                  <tr key={f.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm font-mono font-medium">{f.code}</td>
                    <td className="py-3 px-4 text-sm">{f.name}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-muted)] max-w-[200px] truncate">{f.description || '-'}</td>
                    <td className="py-3 px-4 text-sm">{TARGET_LABELS[f.target_type]}{f.target_id ? ` #${f.target_id}` : ''}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${f.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {f.enabled ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button onClick={() => toggleFlag(f.id)} className={`btn-secondary text-xs py-1 px-2 ${f.enabled ? 'text-red-600' : 'text-green-600'}`}>
                        {f.enabled ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold">Nouveau feature flag</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Code</label>
                  <input className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="module_x" />
                </div>
                <div>
                  <label className="label">Nom</label>
                  <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Module X" />
                </div>
              </div>
              <div>
                <label className="label">Description</label>
                <input className="input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={form.target_type} onChange={e => setForm({ ...form, target_type: e.target.value })}>
                    <option value="global">Global</option>
                    <option value="company">Societe</option>
                    <option value="plan">Plan</option>
                  </select>
                </div>
                <div>
                  <label className="label">ID cible</label>
                  <input className="input" type="number" value={form.target_id} onChange={e => setForm({ ...form, target_id: e.target.value })} />
                </div>
                <div>
                  <label className="label">Actif</label>
                  <select className="input" value={form.enabled} onChange={e => setForm({ ...form, enabled: Number(e.target.value) })}>
                    <option value={1}>Oui</option>
                    <option value={0}>Non</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Creation...' : 'Creer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
