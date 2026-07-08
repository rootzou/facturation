import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Ticket, AlertTriangle, MessageSquare, Search, Send, X, Clock, CheckCircle, AlertCircle } from 'lucide-react'

const STATUS_CONFIG = {
  open: { label: 'Ouvert', className: 'bg-blue-100 text-blue-700' },
  in_progress: { label: 'En cours', className: 'bg-amber-100 text-amber-700' },
  resolved: { label: 'Resolu', className: 'bg-green-100 text-green-700' },
  closed: { label: 'Ferme', className: 'bg-gray-100 text-gray-700' },
}

export default function AdminTickets() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => { load() }, [currentPage, pageSize, statusFilter])

  const load = async () => {
    setLoading(true)
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (statusFilter) params.set('status', statusFilter)
      const res = await api.get(`/admin/tickets?${params.toString()}`)
      const payload = res?.data ?? res
      setTickets(Array.isArray(payload?.data) ? payload.data : [])
      setTotal(Number(payload?.total ?? 0))
    } catch (err) {
      setError(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const openTicket = async (id) => {
    try {
      const res = await api.get(`/admin/tickets/${id}`)
      setSelectedTicket(res?.data ?? res)
      setReplyText('')
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const handleReply = async () => {
    if (!replyText.trim()) return toast.error('Message requis')
    setSending(true)
    try {
      await api.post(`/admin/tickets/${selectedTicket.id}/update`, {
        message: replyText,
        status: selectedTicket.status === 'open' ? 'in_progress' : undefined,
      })
      toast.success('Message envoye')
      setReplyText('')
      openTicket(selectedTicket.id)
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSending(false)
    }
  }

  const updateStatus = async (status) => {
    setSending(true)
    try {
      await api.post(`/admin/tickets/${selectedTicket.id}/update`, { status })
      toast.success('Statut mis a jour')
      openTicket(selectedTicket.id)
      load()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSending(false)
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
        <h1 className="text-2xl font-bold">Support tickets</h1>
        <div className="text-sm text-[var(--text-muted)]">{total} ticket(s)</div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['', 'open', 'in_progress', 'resolved', 'closed'].map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setCurrentPage(1) }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? 'bg-[#7c3aed] text-white' : 'bg-[var(--surface2)] text-[var(--text-muted)] hover:bg-[var(--hover-bg)]'}`}>
            {s ? STATUS_CONFIG[s]?.label : 'Tous'}
          </button>
        ))}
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
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Societe</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Client</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Sujet</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Priorite</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Messages</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Statut</th>
                  <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.length === 0 ? (
                  <tr><td colSpan="8" className="py-12 text-center text-[var(--text-subtle)]">Aucun ticket</td></tr>
                ) : tickets.map(t => (
                  <tr key={t.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="py-3 px-4 text-sm whitespace-nowrap">{new Date(t.created_at).toLocaleDateString('fr-FR')}</td>
                    <td className="py-3 px-4 text-sm font-medium">{t.company_name}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-muted)]">{t.firstname} {t.lastname}</td>
                    <td className="py-3 px-4 text-sm max-w-[200px] truncate">{t.subject}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.priority === 'high' ? 'bg-red-100 text-red-700' : t.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                        {t.priority || 'normal'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" /> {t.message_count}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_CONFIG[t.status]?.className || 'bg-gray-100'}`}>
                        {STATUS_CONFIG[t.status]?.label || t.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button onClick={() => openTicket(t.id)} className="btn-secondary text-xs py-1 px-3">
                        Voir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={Math.max(1, Math.ceil(total / pageSize))}
          total={total}
          pageSize={pageSize}
          startItem={total === 0 ? 0 : (currentPage - 1) * pageSize + 1}
          endItem={Math.min(currentPage * pageSize, total)}
          onPageChange={setCurrentPage}
          onPageSizeChange={(s) => { setPageSize(s); setCurrentPage(1) }}
        />
      </div>

      {selectedTicket && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setSelectedTicket(null)}>
          <div className="bg-[var(--surface)] rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <div>
                <h2 className="text-lg font-bold">{selectedTicket.subject}</h2>
                <p className="text-sm text-[var(--text-muted)]">{selectedTicket.company_name} - {selectedTicket.firstname} {selectedTicket.lastname}</p>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="p-1.5 rounded-lg hover:bg-[var(--hover-bg)]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 px-4 py-2 border-b border-[var(--border)]">
              {['open', 'in_progress', 'resolved', 'closed'].map(s => (
                <button key={s} onClick={() => updateStatus(s)} disabled={sending}
                  className={`text-xs px-3 py-1 rounded-lg ${selectedTicket.status === s ? 'bg-[#7c3aed] text-white' : 'bg-[var(--surface2)] text-[var(--text-muted)] hover:bg-[var(--hover-bg)]'}`}>
                  {STATUS_CONFIG[s]?.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {selectedTicket.messages?.map(m => (
                <div key={m.id} className={`flex ${m.is_admin ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${m.is_admin ? 'bg-[#7c3aed] text-white' : 'bg-[var(--surface2)]'}`}>
                    <p className="text-xs opacity-70 mb-1">{m.is_admin ? 'Moi' : `${m.firstname} ${m.lastname}`} - {new Date(m.created_at).toLocaleString('fr-FR')}</p>
                    <p className="text-sm whitespace-pre-wrap">{m.message}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-[var(--border)]">
              <div className="flex gap-2">
                <textarea className="input flex-1" rows={2} value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Votre reponse..." />
                <button onClick={handleReply} disabled={sending || !replyText.trim()} className="btn-primary self-end">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
