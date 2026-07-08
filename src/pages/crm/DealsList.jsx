import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, X, Save, AlertTriangle } from 'lucide-react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { DEAL_STAGES } from '../../utils/constants'

const emptyForm = {
  title: '',
  client_id: '',
  value: 0,
  stage: 'lead',
  probability: 0,
  expected_close_date: '',
  notes: '',
}

export default function DealsList() {
  const [pipeline, setPipeline] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingDeal, setEditingDeal] = useState(null)
  const [clients, setClients] = useState([])
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    loadData()
    loadClients()
  }, [])

  const normalizePayload = (res) => {
    const payload = res?.data ?? res
    return payload?.data ?? payload ?? {}
  }

  const loadData = async () => {
    try {
      setError('')
      const res = await api.get('/deals')
      const payload = normalizePayload(res)
      setPipeline(payload.pipeline || [])
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const loadClients = async () => {
    try {
      const res = await api.get('/clients?limit=100')
      const payload = normalizePayload(res)
      setClients(payload.data || [])
    } catch (err) {
      const message = err?.message || 'Erreur de chargement des clients'
      setError(message)
      toast.error(message)
    }
  }

  const openCreate = () => {
    setEditingDeal(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (deal) => {
    setEditingDeal(deal)
    setForm({
      title: deal.title || '',
      client_id: deal.client_id || '',
      value: deal.value ?? 0,
      stage: deal.stage || 'lead',
      probability: deal.probability ?? 0,
      expected_close_date: deal.expected_close_date || '',
      notes: deal.notes || '',
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingDeal(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.title.trim()) {
      toast.error('Le titre est requis')
      return
    }

    const payload = {
      ...form,
      client_id: form.client_id || null,
      value: Number(form.value || 0),
      probability: Number(form.probability || 0),
    }

    try {
      if (editingDeal) {
        await api.post(`/deals/${editingDeal.id}/edit`, payload)
        toast.success('Opportunité mise à jour')
      } else {
        await api.post('/deals/create', payload)
        toast.success('Opportunité créée')
      }
      closeModal()
      loadData()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const handleDelete = async (deal) => {
    if (!confirm(`Supprimer l'opportunité "${deal.title}" ?`)) return

    try {
      await api.delete(`/deals/${deal.id}/delete`)
      toast.success('Opportunité supprimée')
      loadData()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const updateStage = async (dealId, newStage) => {
    try {
      await api.post(`/deals/${dealId}/edit`, { stage: newStage })
      toast.success('Statut mis à jour')
      loadData()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Pipeline</h1>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger le pipeline</p>
            <button onClick={() => window.location.reload()} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pipeline des opportunités</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouvelle opportunité
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto">
        {pipeline.map(stage => (
          <div key={stage.stage} className="bg-[var(--surface2)] rounded-xl p-3 min-w-[200px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold capitalize">{stage.stage}</h3>
              <span className="text-xs text-[var(--text-muted)] bg-[var(--surface)] px-2 py-1 rounded-full">
                {stage.count} - {Number(stage.total).toLocaleString()} TND
              </span>
            </div>
            <div className="space-y-2">
              {stage.deals.map(deal => (
                <div key={deal.id} className="bg-[var(--surface)] rounded-lg p-3 shadow-sm border border-[var(--border)]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm">{deal.title}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {deal.firstname} {deal.lastname}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEdit(deal)}
                      className="p-1 text-[#7c3aed] hover:bg-[#7c3aed]/10 rounded"
                      title="Modifier"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-semibold">{Number(deal.value).toLocaleString()} TND</span>
                    <span className="text-xs text-[var(--text-subtle)]">{deal.probability}%</span>
                  </div>

                  {stage.stage !== 'won' && stage.stage !== 'lost' && (
                    <select
                      className="mt-2 text-xs input-field py-1"
                      value={deal.stage}
                      onChange={e => updateStage(deal.id, e.target.value)}
                    >
                      {DEAL_STAGES.filter(s => s.value !== 'won' && s.value !== 'lost').map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  )}

                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(deal)}
                      className="text-xs text-[#7c3aed] hover:text-[#6d28d9]"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(deal)}
                      className="text-xs text-[#ef4444] hover:text-red-800 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
              {stage.deals.length === 0 && (
                <p className="text-xs text-[var(--text-subtle)] text-center py-4">Aucune opportunité</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] rounded-xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <h3 className="text-lg font-semibold">
                {editingDeal ? 'Modifier une opportunité' : 'Nouvelle opportunité'}
              </h3>
              <button type="button" onClick={closeModal} className="p-2 rounded-lg hover:bg-[var(--surface2)]">
                <X className="w-5 h-5 text-[var(--text-muted)]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 p-6">
              <div>
                <label className="block text-sm font-medium mb-1">Titre *</label>
                <input className="input-field" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Client</label>
                <select className="input-field" value={form.client_id} onChange={e => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Sélectionner</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.firstname} {c.lastname}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Montant</label>
                  <input
                    type="number"
                    className="input-field"
                    value={form.value}
                    onChange={e => setForm({ ...form, value: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Probabilité %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="input-field"
                    value={form.probability}
                    onChange={e => setForm({ ...form, probability: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Statut</label>
                <select className="input-field" value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value })}>
                  {DEAL_STAGES.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Date de clôture prévue</label>
                <input
                  type="date"
                  className="input-field"
                  value={form.expected_close_date}
                  onChange={e => setForm({ ...form, expected_close_date: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  className="input-field"
                  rows="3"
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-secondary">Annuler</button>
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  {editingDeal ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
