import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Key, AlertTriangle, Plus, Copy, Trash2, CheckCircle, XCircle, Eye, EyeOff } from 'lucide-react'

export default function AdminApiTokens() {
  const { user } = useAuth()
  const [tokens, setTokens] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [createdToken, setCreatedToken] = useState(null)
  const [form, setForm] = useState({ company_id: '', name: '', expires_at: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/api-tokens')
      const payload = res?.data ?? res
      setTokens(Array.isArray(payload) ? payload : [])
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.company_id || !form.name) return toast.error('Societe et nom requis')
    setSaving(true)
    try {
      const res = await api.post('/admin/api-tokens/create', form)
      const payload = res?.data ?? res
      setCreatedToken(payload)
      toast.success('Token cree')
      setForm({ company_id: '', name: '', expires_at: '' })
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const handleRevoke = async (id) => {
    if (!confirm('Revoguer ce token ?')) return
    try {
      await api.post(`/admin/api-tokens/${id}/revoke`)
      toast.success('Token revoque')
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const copyToken = (token) => {
    navigator.clipboard.writeText(token)
    toast.success('Token copie')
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
        <h1 className="text-2xl font-bold">API tokens</h1>
        <button onClick={() => { setCreatedToken(null); setShowModal(true) }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau token
        </button>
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
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Nom</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Societe</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Token</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Permissions</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Expire le</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actif</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tokens.length === 0 ? (
                  <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucun token</td></tr>
                ) : tokens.map(t => (
                  <tr key={t.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm font-medium">{t.name}</td>
                    <td className="py-3 px-4 text-sm">{t.company_name}</td>
                    <td className="py-3 px-4 text-sm font-mono text-[var(--text-muted)]">{t.token}</td>
                    <td className="py-3 px-4 text-sm">{(typeof t.permissions === 'string' ? JSON.parse(t.permissions) : t.permissions)?.join(', ')}</td>
                    <td className="py-3 px-4 text-sm">{t.expires_at ? new Date(t.expires_at).toLocaleDateString('fr-FR') : '-'}</td>
                    <td className="py-3 px-4">
                      {t.active ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-400" />}
                    </td>
                    <td className="py-3 px-4">
                      {t.active && (
                        <button onClick={() => handleRevoke(t.id)} className="btn-secondary text-xs py-1 px-2 text-red-600" title="Revoguer">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && !createdToken && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold">Nouveau token API</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label">Nom</label>
                <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Mon integration" />
              </div>
              <div>
                <label className="label">ID Societe</label>
                <input className="input" type="number" value={form.company_id} onChange={e => setForm({ ...form, company_id: e.target.value })} placeholder="ID de la societe" />
              </div>
              <div>
                <label className="label">Expire le (optionnel)</label>
                <input className="input" type="date" value={form.expires_at} onChange={e => setForm({ ...form, expires_at: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Creation...' : 'Creer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {createdToken && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => { setCreatedToken(null); setShowModal(false) }}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-green-600">Token cree avec succes</h2>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm font-medium text-amber-800 mb-2">Copiez ce token maintenant. Il ne sera plus affiche.</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-white border rounded text-xs font-mono break-all">{createdToken.token}</code>
                <button onClick={() => copyToken(createdToken.token)} className="btn-secondary text-xs py-2 px-3">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <button onClick={() => { setCreatedToken(null); setShowModal(false) }} className="btn-primary w-full">
              J'ai copie le token
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
