import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Plus, Edit3, Trash2, AlertTriangle, X, Loader2, Check, Eye, EyeOff } from 'lucide-react'

const MODULE_OPTIONS = [
  { code: 'invoices', label: 'Facturation' },
  { code: 'crm', label: 'CRM' },
  { code: 'hr', label: 'RH' },
]

export default function AdminPlans() {
  const { user } = useAuth()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: '', code: '', description: '', price_monthly: 0, price_yearly: 0,
    max_users: 1, max_clients: 0, max_employees: 0, max_invoices: 0,
    modules: [], active: 1,
  })

  useEffect(() => { loadPlans() }, [])

  const loadPlans = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/plans?limit=100')
      const d = res?.data ?? res
      setPlans(Array.isArray(d?.data) ? d.data : [])
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', code: '', description: '', price_monthly: 0, price_yearly: 0, max_users: 1, max_clients: 0, max_employees: 0, max_invoices: 0, modules: [], active: 1 })
    setShowModal(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    const modules = typeof p.modules === 'string' ? JSON.parse(p.modules) : (p.modules || [])
    setForm({
      name: p.name, code: p.code, description: p.description || '',
      price_monthly: p.price_monthly, price_yearly: p.price_yearly,
      max_users: p.max_users, max_clients: p.max_clients, max_employees: p.max_employees, max_invoices: p.max_invoices,
      modules: Array.isArray(modules) ? modules : [],
      active: p.active,
    })
    setShowModal(true)
  }

  const toggleModule = (code) => {
    setForm(f => ({ ...f, modules: f.modules.includes(code) ? f.modules.filter(m => m !== code) : [...f.modules, code] }))
  }

  const handleSave = async () => {
    if (!form.name || !form.code) { toast.error('Nom et code requis'); return }
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/admin/plans/${editing.id}`, form)
        toast.success('Plan mis a jour')
      } else {
        await api.post('/admin/plans/create', form)
        toast.success('Plan cree')
      }
      setShowModal(false)
      loadPlans()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer le plan "${name}" ?`)) return
    try {
      await api.delete(`/admin/plans/${id}/delete`)
      toast.success('Plan supprime')
      loadPlans()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  if (!user || user.role !== 'super_admin') {
    return <div className="text-center py-12"><AlertTriangle className="w-12 h-12 mx-auto mb-3 text-amber-400" /><p className="font-medium">Acces reserve</p></div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Plans d'abonnement</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau plan
        </button>
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold">Plan</th>
                  <th className="py-3 px-4 text-sm font-semibold">Code</th>
                  <th className="py-3 px-4 text-sm font-semibold">Mensuel</th>
                  <th className="py-3 px-4 text-sm font-semibold">Annuel</th>
                  <th className="py-3 px-4 text-sm font-semibold">Users</th>
                  <th className="py-3 px-4 text-sm font-semibold">Modules</th>
                  <th className="py-3 px-4 text-sm font-semibold">Statut</th>
                  <th className="py-3 px-4 text-sm font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.length === 0 ? (
                  <tr><td colSpan="8" className="py-12 text-center text-[var(--text-subtle)]">Aucun plan</td></tr>
                ) : plans.map(p => {
                  const modules = typeof p.modules === 'string' ? JSON.parse(p.modules) : (p.modules || [])
                  return (
                    <tr key={p.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)]">
                      <td className="py-3 px-4 text-sm font-medium">{p.name}</td>
                      <td className="py-3 px-4 text-sm font-mono text-[var(--text-muted)]">{p.code}</td>
                      <td className="py-3 px-4 text-sm font-bold">{Number(p.price_monthly).toFixed(2)} TND</td>
                      <td className="py-3 px-4 text-sm">{Number(p.price_yearly).toFixed(2)} TND</td>
                      <td className="py-3 px-4 text-sm">{p.max_users}</td>
                      <td className="py-3 px-4 text-sm">
                        <div className="flex gap-1 flex-wrap">
                          {modules.map(m => <span key={m} className="text-xs bg-[#7c3aed]/10 text-[#7c3aed] px-1.5 py-0.5 rounded">{m}</span>)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {p.active ? <span className="text-xs text-green-600 flex items-center gap-1"><Check className="w-3 h-3" /> Actif</span> : <span className="text-xs text-red-600 flex items-center gap-1"><EyeOff className="w-3 h-3" /> Inactif</span>}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-[var(--hover-bg)] rounded"><Edit3 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(p.id, p.name)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-2xl bg-[var(--surface)] rounded-2xl border border-[var(--border)] max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] sticky top-0 bg-[var(--surface)]">
              <h2 className="text-lg font-bold">{editing ? 'Modifier' : 'Nouveau'} plan</h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-[var(--hover-bg)]"><X className="w-5 h-5" /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Nom *</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Code *</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="free, starter, pro..." /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Description</label><textarea className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none resize-none" rows="2" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Prix mensuel (TND)</label><input type="number" step="0.01" className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.price_monthly} onChange={e => setForm({...form, price_monthly: Number(e.target.value)})} /></div>
                <div><label className="block text-sm font-medium mb-1">Prix annuel (TND)</label><input type="number" step="0.01" className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.price_yearly} onChange={e => setForm({...form, price_yearly: Number(e.target.value)})} /></div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div><label className="block text-sm font-medium mb-1">Max users</label><input type="number" className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.max_users} onChange={e => setForm({...form, max_users: Number(e.target.value)})} /></div>
                <div><label className="block text-sm font-medium mb-1">Max clients</label><input type="number" className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.max_clients} onChange={e => setForm({...form, max_clients: Number(e.target.value)})} /></div>
                <div><label className="block text-sm font-medium mb-1">Max employes</label><input type="number" className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.max_employees} onChange={e => setForm({...form, max_employees: Number(e.target.value)})} /></div>
                <div><label className="block text-sm font-medium mb-1">Max factures</label><input type="number" className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.max_invoices} onChange={e => setForm({...form, max_invoices: Number(e.target.value)})} /></div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Modules</label>
                <div className="flex gap-3">
                  {MODULE_OPTIONS.map(m => (
                    <button key={m.code} onClick={() => toggleModule(m.code)} className={`px-4 py-2 rounded-lg text-sm border-2 transition-all ${form.modules.includes(m.code) ? 'border-[#7c3aed] bg-[#7c3aed]/10 text-[#7c3aed]' : 'border-[var(--border)] text-[var(--text-muted)]'}`}>
                      {form.modules.includes(m.code) && <Check className="w-3 h-3 inline mr-1" />}
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Actif</label><select className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.active} onChange={e => setForm({...form, active: Number(e.target.value)})}><option value={1}>Oui</option><option value={0}>Non</option></select></div>
            </div>
            <div className="px-6 py-4 border-t border-[var(--border)] flex justify-end gap-2">
              <button onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />}{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
