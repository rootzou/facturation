import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Mail, AlertTriangle, Edit2, CheckCircle, XCircle } from 'lucide-react'

export default function AdminEmailTemplates() {
  const { user } = useAuth()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ subject: '', body: '', active: 1 })
  const [saving, setSaving] = useState(false)
  const [previewVars, setPreviewVars] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/email-templates')
      const payload = res?.data ?? res
      setTemplates(Array.isArray(payload) ? payload : [])
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const openEdit = (t) => {
    setEditing(t)
    setForm({ subject: t.subject, body: t.body, active: t.active })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.subject || !form.body) return toast.error('Sujet et corps requis')
    setSaving(true)
    try {
      await api.post(`/admin/email-templates/${editing.id}`, form)
      toast.success('Template mis a jour')
      setEditing(null)
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const availableVars = ['{{company_name}}', '{{user_name}}', '{{user_email}}', '{{plan_name}}', '{{amount}}', '{{due_date}}', '{{invoice_number}}', '{{login_url}}', '{{year}}']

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
        <h1 className="text-2xl font-bold">Templates d'emails</h1>
        <div className="text-sm text-[var(--text-muted)]">{templates.length} template(s)</div>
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
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Code</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Sujet</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actif</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {templates.length === 0 ? (
                  <tr><td colSpan="5" className="py-12 text-center text-[var(--text-subtle)]">Aucun template</td></tr>
                ) : templates.map(t => (
                  <tr key={t.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm font-medium">{t.name}</td>
                    <td className="py-3 px-4 text-sm font-mono text-[var(--text-muted)]">{t.code}</td>
                    <td className="py-3 px-4 text-sm max-w-[300px] truncate">{t.subject}</td>
                    <td className="py-3 px-4">
                      {t.active ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-400" />}
                    </td>
                    <td className="py-3 px-4">
                      <button onClick={() => openEdit(t)} className="btn-secondary text-xs py-1 px-2">
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <h2 className="text-lg font-bold">Modifier: {editing.name}</h2>
              <button onClick={() => setEditing(null)} className="p-1 rounded-lg hover:bg-[var(--hover-bg)]">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4 flex-1 overflow-y-auto">
              <div>
                <label className="label">Sujet</label>
                <input className="input" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Corps HTML</label>
                  <button type="button" onClick={() => setPreviewVars(!previewVars)} className="text-xs text-[#7c3aed] hover:underline">
                    {previewVars ? 'Masquer les variables' : 'Voir les variables'}
                  </button>
                </div>
                {previewVars && (
                  <div className="flex flex-wrap gap-1.5 mb-2 p-2 bg-[var(--surface2)] rounded-lg">
                    {availableVars.map(v => (
                      <button key={v} type="button" onClick={() => setForm({ ...form, body: form.body + v })}
                        className="px-2 py-0.5 text-xs bg-[#7c3aed]/10 text-[#7c3aed] rounded hover:bg-[#7c3aed]/20">
                        {v}
                      </button>
                    ))}
                  </div>
                )}
                <textarea className="input font-mono text-sm" rows={15} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} />
              </div>
              <div className="flex items-center gap-2">
                <label className="label mb-0">Actif</label>
                <input type="checkbox" className="w-4 h-4" checked={!!form.active} onChange={e => setForm({ ...form, active: e.target.checked ? 1 : 0 })} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
