import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Search, Edit3, Trash2, AlertTriangle, UserCheck, UserX, X, Check, Loader2 } from 'lucide-react'

const ROLES = ['super_admin', 'admin', 'manager', 'employee']

export default function AdminUsers() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(15)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [companies, setCompanies] = useState([])

  const [form, setForm] = useState({ firstname: '', lastname: '', email: '', password: '', role: 'employee', phone: '', company_id: '', active: 1 })

  useEffect(() => { loadUsers() }, [page, limit, search, roleFilter])
  useEffect(() => { api.get('/admin/companies?limit=200').then(r => { const d = r?.data ?? r; setCompanies(Array.isArray(d?.data) ? d.data : []) }).catch(() => {}) }, [])

  const loadUsers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: String(limit), offset: String((page - 1) * limit) })
      if (search) params.set('search', search)
      if (roleFilter) params.set('role', roleFilter)
      const res = await api.get(`/admin/users?${params}`)
      const payload = res?.data ?? res
      setUsers(Array.isArray(payload?.data) ? payload.data : [])
      setTotal(Number(payload?.total ?? 0))
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ firstname: '', lastname: '', email: '', password: '', role: 'employee', phone: '', company_id: '', active: 1 })
    setShowModal(true)
  }

  const openEdit = (u) => {
    setEditing(u)
    setForm({ firstname: u.firstname, lastname: u.lastname, email: u.email, password: '', role: u.role, phone: u.phone || '', company_id: u.company_id, active: u.active })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.firstname || !form.lastname || !form.email || (!editing && !form.password) || !form.company_id) {
      toast.error('Champs obligatoires: prenom, nom, email, mot de passe, societe')
      return
    }
    setSaving(true)
    try {
      if (editing) {
        const payload = { ...form }
        if (!payload.password) delete payload.password
        const res = await api.put(`/admin/users/${editing.id}`, payload)
        toast.success('Utilisateur mis a jour')
      } else {
        await api.post('/admin/users/create', form)
        toast.success('Utilisateur cree')
      }
      setShowModal(false)
      loadUsers()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer l'utilisateur "${name}" ?`)) return
    try {
      await api.delete(`/admin/users/${id}/delete`)
      toast.success('Utilisateur supprime')
      loadUsers()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  if (!user || user.role !== 'super_admin') {
    return <div className="text-center py-12"><AlertTriangle className="w-12 h-12 mx-auto mb-3 text-amber-400" /><p className="font-medium">Acces reserve</p></div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Utilisateurs</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvel utilisateur
        </button>
      </div>

      <div className="card space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] focus:ring-2 focus:ring-[#7c3aed] outline-none" placeholder="Rechercher..." value={search} onChange={e => { setPage(1); setSearch(e.target.value) }} />
          </div>
          <select className="py-2 px-3 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)]" value={roleFilter} onChange={e => { setPage(1); setRoleFilter(e.target.value) }}>
            <option value="">Tous les roles</option>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold">Nom</th>
                  <th className="py-3 px-4 text-sm font-semibold">Email</th>
                  <th className="py-3 px-4 text-sm font-semibold">Societe</th>
                  <th className="py-3 px-4 text-sm font-semibold">Role</th>
                  <th className="py-3 px-4 text-sm font-semibold">Statut</th>
                  <th className="py-3 px-4 text-sm font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan="6" className="py-12 text-center text-[var(--text-subtle)]">Aucun utilisateur</td></tr>
                ) : users.map(u => (
                  <tr key={u.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)]">
                    <td className="py-3 px-4 text-sm font-medium">{u.firstname} {u.lastname}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-muted)]">{u.email}</td>
                    <td className="py-3 px-4 text-sm">{u.company_name}</td>
                    <td className="py-3 px-4"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'super_admin' ? 'bg-purple-100 text-purple-700' : u.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span></td>
                    <td className="py-3 px-4">{u.active ? <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Actif</span> : <span className="text-xs text-red-600 flex items-center gap-1"><XCircle className="w-3 h-3" /> Inactif</span>}</td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => openEdit(u)} className="p-1.5 hover:bg-[var(--hover-bg)] rounded" title="Modifier"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(u.id, `${u.firstname} ${u.lastname}`)} className="p-1.5 hover:bg-red-50 rounded text-red-500" title="Supprimer"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} total={total} pageSize={limit} startItem={(page - 1) * limit + 1} endItem={Math.min(page * limit, total)} onPageChange={setPage} onPageSizeChange={s => { setLimit(s); setPage(1) }} />
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-lg bg-[var(--surface)] rounded-2xl border border-[var(--border)]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <h2 className="text-lg font-bold">{editing ? 'Modifier' : 'Nouvel'} utilisateur</h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-[var(--hover-bg)]"><X className="w-5 h-5" /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Prenom *</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.firstname} onChange={e => setForm({...form, firstname: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Nom *</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.lastname} onChange={e => setForm({...form, lastname: e.target.value})} /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Email *</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
              <div><label className="block text-sm font-medium mb-1">{editing ? 'Nouveau mot de passe (laisser vide pour conserver)' : 'Mot de passe *'}</label><input type="password" className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Societe *</label><select className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.company_id} onChange={e => setForm({...form, company_id: e.target.value})}><option value="">--</option>{companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">Role</label><select className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] focus:ring-2 focus:ring-[#7c3aed] outline-none" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>{ROLES.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Telephone</label><input className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
                <div><label className="block text-sm font-medium mb-1">Actif</label><select className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface)] outline-none" value={form.active} onChange={e => setForm({...form, active: Number(e.target.value)})}><option value={1}>Oui</option><option value={0}>Non</option></select></div>
              </div>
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

function CheckCircle({ className }) { return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> }
function XCircle({ className }) { return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> }
