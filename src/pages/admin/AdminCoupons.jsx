import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Tag, AlertTriangle, Plus, Edit2, Trash2, Percent, DollarSign, CheckCircle, XCircle } from 'lucide-react'

export default function AdminCoupons() {
  const { user } = useAuth()
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    code: '', description: '', discount_type: 'percentage', discount_value: '',
    max_uses: '', min_amount: '', plan_id: '', valid_from: '', valid_until: '', active: 1
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/coupons')
      const payload = res?.data ?? res
      setCoupons(Array.isArray(payload) ? payload : [])
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ code: '', description: '', discount_type: 'percentage', discount_value: '', max_uses: '', min_amount: '', plan_id: '', valid_from: new Date().toISOString().split('T')[0], valid_until: '', active: 1 })
    setShowModal(true)
  }

  const openEdit = (c) => {
    setEditing(c)
    setForm({
      code: c.code, description: c.description || '', discount_type: c.discount_type, discount_value: c.discount_value,
      max_uses: c.max_uses || '', min_amount: c.min_amount || '', plan_id: c.plan_id || '',
      valid_from: c.valid_from, valid_until: c.valid_until || '', active: c.active
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.code || !form.discount_value) return toast.error('Code et valeur requis')
    setSaving(true)
    try {
      if (editing) {
        await api.post(`/admin/coupons/${editing.id}`, form)
        toast.success('Coupon mis a jour')
      } else {
        await api.post('/admin/coupons/create', form)
        toast.success('Coupon cree')
      }
      setShowModal(false)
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
        <h1 className="text-2xl font-bold">Coupons</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau coupon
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
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Code</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Description</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Reduction</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Plan</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Validite</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actif</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.length === 0 ? (
                  <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucun coupon</td></tr>
                ) : coupons.map(c => (
                  <tr key={c.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm font-mono font-bold text-[#7c3aed]">{c.code}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-muted)] max-w-[200px] truncate">{c.description || '-'}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className="inline-flex items-center gap-1">
                        {c.discount_type === 'percentage' ? <Percent className="w-3 h-3" /> : <DollarSign className="w-3 h-3" />}
                        {c.discount_type === 'percentage' ? `${c.discount_value}%` : `${Number(c.discount_value).toFixed(2)} TND`}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{c.plan_name || 'Tous'}</td>
                    <td className="py-3 px-4 text-sm whitespace-nowrap">
                      {new Date(c.valid_from).toLocaleDateString('fr-FR')}
                      {c.valid_until ? ` - ${new Date(c.valid_until).toLocaleDateString('fr-FR')}` : ''}
                    </td>
                    <td className="py-3 px-4">
                      {c.active ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-400" />}
                    </td>
                    <td className="py-3 px-4">
                      <button onClick={() => openEdit(c)} className="btn-secondary text-xs py-1 px-2">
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

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold">{editing ? 'Modifier le coupon' : 'Nouveau coupon'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Code</label>
                  <input className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="PROMO10" disabled={!!editing} />
                </div>
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })}>
                    <option value="percentage">Pourcentage</option>
                    <option value="fixed">Montant fixe</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Valeur</label>
                  <input className="input" type="number" step="0.01" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} />
                </div>
                <div>
                  <label className="label">Plan (optionnel)</label>
                  <input className="input" type="number" value={form.plan_id} onChange={e => setForm({ ...form, plan_id: e.target.value })} placeholder="ID plan" />
                </div>
              </div>
              <div>
                <label className="label">Description</label>
                <input className="input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Max utilisations</label>
                  <input className="input" type="number" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })} />
                </div>
                <div>
                  <label className="label">Montant min</label>
                  <input className="input" type="number" step="0.01" value={form.min_amount} onChange={e => setForm({ ...form, min_amount: e.target.value })} />
                </div>
                <div>
                  <label className="label">Actif</label>
                  <select className="input" value={form.active} onChange={e => setForm({ ...form, active: Number(e.target.value) })}>
                    <option value={1}>Oui</option>
                    <option value={0}>Non</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Valable du</label>
                  <input className="input" type="date" value={form.valid_from} onChange={e => setForm({ ...form, valid_from: e.target.value })} />
                </div>
                <div>
                  <label className="label">Valable jusqu'au</label>
                  <input className="input" type="date" value={form.valid_until} onChange={e => setForm({ ...form, valid_until: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Enregistrement...' : editing ? 'Mettre a jour' : 'Creer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
