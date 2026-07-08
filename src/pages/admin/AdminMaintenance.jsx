import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Wrench, AlertTriangle, Play, Square, Clock } from 'lucide-react'

export default function AdminMaintenance() {
  const { user } = useAuth()
  const [data, setData] = useState({ active: null, history: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [toggling, setToggling] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/maintenance')
      const payload = res?.data ?? res
      setData(payload)
      setMessage(payload?.active?.message || '')
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async () => {
    setToggling(true)
    try {
      await api.post('/admin/maintenance/toggle', { message: message || 'Maintenance en cours' })
      toast.success(data.active ? 'Mode maintenance desactive' : 'Mode maintenance active')
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setToggling(false)
    }
  }

  const duration = (startedAt) => {
    const diff = new Date() - new Date(startedAt)
    const hours = Math.floor(diff / 3600000)
    const minutes = Math.floor((diff % 3600000) / 60000)
    return `${hours}h ${minutes}m`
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
      <h1 className="text-2xl font-bold">Mode maintenance</h1>

      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${data.active ? 'bg-amber-100' : 'bg-green-100'}`}>
            {data.active ? <Wrench className="w-8 h-8 text-amber-600" /> : <Play className="w-8 h-8 text-green-600" />}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold mb-1">
              {data.active ? 'Maintenance en cours' : 'Systeme operationnel'}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              {data.active
                ? `Demarree le ${new Date(data.active.started_at).toLocaleString('fr-FR')} (duree: ${duration(data.active.started_at)})`
                : 'Aucune maintenance en cours'}
            </p>
            {!data.active && (
              <div className="mb-4">
                <label className="label">Message de maintenance</label>
                <input className="input max-w-md" value={message} onChange={e => setMessage(e.target.value)} placeholder="Maintenance planifiee..." />
              </div>
            )}
            <button onClick={handleToggle} disabled={toggling}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${data.active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}>
              {data.active ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {toggling ? '...' : data.active ? 'Terminer la maintenance' : 'Activer le mode maintenance'}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-bold p-4 pb-0">Historique</h2>
        {loading ? <LoadingSpinner /> : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <button onClick={load} className="btn-secondary mt-4 text-sm">Reessayer</button>
          </div>
        ) : (
          <div className="overflow-x-auto p-4 pt-2">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Message</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Demarree</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Terminee</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Par</th>
                </tr>
              </thead>
              <tbody>
                {data.history?.length === 0 ? (
                  <tr><td colSpan="4" className="py-12 text-center text-[var(--text-subtle)]">Aucun historique</td></tr>
                ) : data.history?.map(h => (
                  <tr key={h.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm">{h.message}</td>
                    <td className="py-3 px-4 text-sm">{new Date(h.started_at).toLocaleString('fr-FR')}</td>
                    <td className="py-3 px-4 text-sm">{h.ended_at ? new Date(h.ended_at).toLocaleString('fr-FR') : '-'}</td>
                    <td className="py-3 px-4 text-sm">User #{h.created_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
