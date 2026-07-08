import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Bell, AlertTriangle, Plus, Send, Info, AlertCircle, CheckCircle } from 'lucide-react'

const TYPE_CONFIG = {
  info: { label: 'Info', className: 'bg-blue-100 text-blue-700' },
  warning: { label: 'Alerte', className: 'bg-amber-100 text-amber-700' },
  success: { label: 'Succes', className: 'bg-green-100 text-green-700' },
  error: { label: 'Erreur', className: 'bg-red-100 text-red-700' },
}

export default function AdminNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', type: 'info', target: 'all' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/notifications')
      const payload = res?.data ?? res
      setNotifications(Array.isArray(payload) ? payload : [])
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.message) return toast.error('Titre et message requis')
    setSaving(true)
    try {
      await api.post('/admin/notifications/create', form)
      toast.success('Notification envoyee')
      setShowModal(false)
      setForm({ title: '', message: '', type: 'info', target: 'all' })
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
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle notification
        </button>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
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
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Date</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Type</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Titre</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Message</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Cible</th>
                </tr>
              </thead>
              <tbody>
                {notifications.length === 0 ? (
                  <tr><td colSpan="5" className="py-12 text-center text-[var(--text-subtle)]">Aucune notification</td></tr>
                ) : notifications.map(n => {
                  const tc = TYPE_CONFIG[n.type] || TYPE_CONFIG.info
                  return (
                    <tr key={n.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                      <td className="py-3 px-4 text-sm whitespace-nowrap">{new Date(n.created_at).toLocaleDateString('fr-FR')}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${tc.className}`}>
                          {n.type === 'info' ? <Info className="w-3 h-3" /> : n.type === 'warning' ? <AlertCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                          {tc.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium">{n.title}</td>
                      <td className="py-3 px-4 text-sm text-[var(--text-muted)] max-w-xs truncate">{n.message}</td>
                      <td className="py-3 px-4 text-sm">{n.target}{n.target_id ? ` #${n.target_id}` : ''}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold">Nouvelle notification</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Titre</label>
                <input className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Titre de la notification" />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="info">Info</option>
                  <option value="warning">Alerte</option>
                  <option value="success">Succes</option>
                  <option value="error">Erreur</option>
                </select>
              </div>
              <div>
                <label className="label">Message</label>
                <textarea className="input" rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Contenu de la notification" />
              </div>
              <div>
                <label className="label">Cible</label>
                <select className="input" value={form.target} onChange={e => setForm({ ...form, target: e.target.value })}>
                  <option value="all">Tous les utilisateurs</option>
                  <option value="company">Societe specifique</option>
                  <option value="user">Utilisateur specifique</option>
                </select>
              </div>
              {form.target !== 'all' && (
                <div>
                  <label className="label">ID {form.target === 'company' ? 'de la societe' : 'de l\'utilisateur'}</label>
                  <input className="input" type="number" value={form.target_id || ''} onChange={e => setForm({ ...form, target_id: e.target.value })} />
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? 'Envoi...' : <><Send className="w-4 h-4" /> Envoyer</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
