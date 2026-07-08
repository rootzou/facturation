import { useEffect, useState } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Edit, Trash2, CalendarDays, Clock, MapPin, X, Save, Search } from 'lucide-react'

const emptyForm = {
  title: '',
  description: '',
  type: 'appointment',
  start_at: '',
  end_at: '',
  location: '',
  all_day: false,
  reminder_minutes: 15,
  status: 'scheduled',
  client_id: '',
  assigned_to: '',
}

export default function AgendaPage() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [clients, setClients] = useState([])
  const [employees, setEmployees] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [filters, setFilters] = useState({
    searchInput: '',
    searchTerm: '',
    type: '',
    status: '',
    from: '',
    to: '',
    pageSize: 10,
    currentPage: 1,
  })

  const toLocalDateTimeInput = (date = new Date()) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  useEffect(() => {
    api.get('/clients?limit=100').then(r => {
      const payload = r?.data ?? r
      setClients(payload?.data?.data ?? payload?.data ?? [])
    }).catch(() => {})
    api.get('/employees?limit=100').then(r => {
      const payload = r?.data ?? r
      setEmployees(payload?.data?.data ?? payload?.data ?? [])
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, searchTerm: prev.searchInput.trim(), currentPage: 1 }))
    }, 300)
    return () => clearTimeout(timer)
  }, [filters.searchInput])

  useEffect(() => {
    loadItems()
  }, [filters.searchTerm, filters.type, filters.status, filters.from, filters.to, filters.pageSize, filters.currentPage])

  const normalize = (res) => {
    if (res && typeof res === 'object' && 'success' in res) return res
    return res?.data ?? res
  }

  const buildQuery = () => {
    const params = new URLSearchParams()
    params.set('limit', String(filters.pageSize))
    params.set('offset', String((filters.currentPage - 1) * filters.pageSize))
    if (filters.searchTerm) params.set('search', filters.searchTerm)
    if (filters.type) params.set('type', filters.type)
    if (filters.status) params.set('status', filters.status)
    if (filters.from) params.set('from', filters.from)
    if (filters.to) params.set('to', filters.to)
    return params.toString()
  }

  const loadItems = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/agenda?${buildQuery()}`)
      const payload = normalize(res)
      const rows = payload?.data?.data ?? payload?.data ?? []
      setItems(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditingItem(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (item) => {
    setEditingItem(item)
    setForm({
      title: item.title || '',
      description: item.description || '',
      type: item.type || 'appointment',
      start_at: item.start_at ? item.start_at.replace(' ', 'T').slice(0, 16) : '',
      end_at: item.end_at ? item.end_at.replace(' ', 'T').slice(0, 16) : '',
      location: item.location || '',
      all_day: Boolean(Number(item.all_day || 0)),
      reminder_minutes: item.reminder_minutes ?? 15,
      status: item.status || 'scheduled',
      client_id: item.client_id || '',
      assigned_to: item.assigned_to || '',
    })
    setShowModal(true)
  }

  const isPastDateTime = (value) => {
    if (!value) return false
    return new Date(value).getTime() < Date.now()
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingItem(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.start_at) {
      toast.error('Titre et date de debut requis')
      return
    }

    if (!editingItem && isPastDateTime(form.start_at)) {
      toast.error('La date de debut ne peut pas etre dans le passe')
      return
    }

    const payload = {
      ...form,
      client_id: form.client_id || null,
      assigned_to: form.assigned_to || null,
      end_at: form.end_at ? form.end_at.replace('T', ' ') : null,
      reminder_minutes: Number(form.reminder_minutes || 0),
      all_day: form.all_day ? 1 : 0,
      start_at: form.start_at.replace('T', ' '),
      status: form.status,
    }

    try {
      if (editingItem) {
        await api.post(`/agenda/${editingItem.id}/edit`, payload)
        toast.success('Element agenda mis a jour')
      } else {
        await api.post('/agenda/create', payload)
        toast.success('Element agenda cree')
      }
      closeModal()
      loadItems()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const handleDelete = async (id, title) => {
    if (!confirm(`Supprimer "${title}" ?`)) return
    try {
      await api.delete(`/agenda/${id}/delete`)
      toast.success('Element agenda supprime')
      loadItems()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize))
  const startItem = total === 0 ? 0 : (filters.currentPage - 1) * filters.pageSize + 1
  const endItem = Math.min(filters.currentPage * filters.pageSize, total)
  const minDateTime = toLocalDateTimeInput(new Date())

  const formatDateTime = (value) => {
    if (!value) return '-'
    const normalized = String(value).includes(' ') ? String(value).replace(' ', 'T') : value
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(normalized))
  }

  const formatTime = (value) => {
    if (!value) return ''
    const normalized = String(value).includes(' ') ? String(value).replace(' ', 'T') : value
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(normalized))
  }

  const formatDayLabel = (value) => {
    if (!value) return ''
    const normalized = String(value).includes(' ') ? String(value).replace(' ', 'T') : `${value}T12:00:00`
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
    }).format(new Date(normalized))
  }

  const getDateKey = (value) => {
    if (!value) return ''
    return String(value).slice(0, 10)
  }

  const toLocalDateKey = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const todayKey = toLocalDateKey(new Date())

  const monthToday = new Date()
  const monthStart = new Date(monthToday.getFullYear(), monthToday.getMonth(), 1)
  const monthEnd = new Date(monthToday.getFullYear(), monthToday.getMonth() + 1, 0)
  const firstWeekDay = (monthStart.getDay() + 6) % 7
  const totalCells = Math.ceil((firstWeekDay + monthEnd.getDate()) / 7) * 7
  const monthCells = Array.from({ length: totalCells }, (_, index) => {
    if (index < firstWeekDay) return null
    const dayNumber = index - firstWeekDay + 1
    if (dayNumber > monthEnd.getDate()) return null
    return new Date(monthToday.getFullYear(), monthToday.getMonth(), dayNumber)
  })

  const groupedItems = items.reduce((acc, item) => {
    const key = getDateKey(item.start_at)
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {})

  const groupedKeys = Object.keys(groupedItems).sort((a, b) => new Date(`${a}T12:00:00`) - new Date(`${b}T12:00:00`))
  const visibleKeys = selectedDate ? [selectedDate] : groupedKeys
  const typeLabel = (type) => (type === 'event' ? 'Evenement' : 'Rendez-vous')
  const typeTone = (item) => {
    if (item.status === 'done') return 'badge-success border-[#10b981]/30'
    if (item.status === 'canceled') return 'badge-danger border-[#ef4444]/30'
    return item.type === 'event'
      ? 'bg-indigo-100 text-indigo-700 border-indigo-200'
      : 'bg-sky-100 text-sky-700 border-sky-200'
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-blue-600 to-sky-500 p-6 text-white shadow-xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.14),transparent_28%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--surface)]/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white/90">
              <CalendarDays className="h-4 w-4" />
              Agenda moderne
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Rendez-vous et evenements au style Google Calendar
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85">
              Vue claire, rapide et fluide pour gerer les rappels, les rendez-vous et les evenements de votre entreprise.
            </p>
          </div>

          <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-2xl bg-[var(--surface)] px-5 py-3 font-semibold text-indigo-700 shadow-lg shadow-indigo-900/20 transition-transform hover:-translate-y-0.5">
            <Plus className="h-4 w-4" />
            Nouveau rendez-vous
          </button>
        </div>

        <div className="relative mt-6 grid gap-3 grid-cols-1 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/15 bg-[var(--surface)]/10 px-4 py-3 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.16em] text-white/70">Total</p>
            <p className="mt-1 text-2xl font-semibold">{total}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-[var(--surface)]/10 px-4 py-3 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.16em] text-white/70">Page</p>
            <p className="mt-1 text-2xl font-semibold">{filters.currentPage} / {totalPages}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-[var(--surface)]/10 px-4 py-3 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.16em] text-white/70">Affichage</p>
            <p className="mt-1 text-2xl font-semibold">{startItem}-{endItem}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <div className="border-b border-[var(--border)] bg-[var(--surface2)]/80 px-5 py-4">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(monthToday)}
              </p>
              <p className="text-xs text-[var(--text-muted)]">Vue rapide du mois en cours</p>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day) => (
                  <div key={day} className="py-2">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {monthCells.map((date, index) => {
                  const key = date ? toLocalDateKey(date) : `empty-${index}`
                  const isToday = date && key === todayKey
                  const isSelected = date && key === selectedDate
                  const count = date ? (groupedItems[key]?.length || 0) : 0

                  return (
                    <div
                      role="button"
                      tabIndex={date ? 0 : -1}
                      onClick={() => date && setSelectedDate(key)}
                      onKeyDown={(e) => {
                        if (!date) return
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedDate(key)
                        }
                      }}
                      key={key}
                      className={`flex h-10 items-center justify-center rounded-xl text-sm transition-colors ${
                        date
                          ? isSelected
                            ? 'bg-indigo-600 text-white shadow ring-2 ring-indigo-200'
                            : isToday
                              ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200'
                              : count > 0
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--surface2)]'
                          : 'text-transparent'
                      }`}
                    >
                      {date ? date.getDate() : '.'}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              Recherche avancée
            </div>
            <div className="mt-4 space-y-3">
              <input
                className="input-field"
                placeholder="Titre, description, lieu..."
                value={filters.searchInput}
                onChange={(e) => setFilters(prev => ({ ...prev, searchInput: e.target.value }))}
              />
              <select className="input-field" value={filters.type} onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value, currentPage: 1 }))}>
                <option value="">Tous les types</option>
                <option value="appointment">Rendez-vous</option>
                <option value="event">Evenement</option>
              </select>
              <select className="input-field" value={filters.status} onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, currentPage: 1 }))}>
                <option value="">Tous les statuts</option>
                <option value="scheduled">Planifie</option>
                <option value="done">Termine</option>
                <option value="canceled">Annule</option>
              </select>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="date" className="input-field" value={filters.from} onChange={(e) => setFilters(prev => ({ ...prev, from: e.target.value, currentPage: 1 }))} />
                <input type="date" className="input-field" value={filters.to} onChange={(e) => setFilters(prev => ({ ...prev, to: e.target.value, currentPage: 1 }))} />
              </div>
            </div>
          </div>
        </aside>

        <section className="space-y-4">
          {error && (
            <div className="rounded-2xl border border-[#ef4444]/30 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Agenda du moment</p>
                <p className="text-sm text-[var(--text-muted)]">
                  {total > 0 ? `${total} element(s) trouve(s)` : 'Aucun element agenda'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  className="input-field w-28"
                  value={filters.pageSize}
                  onChange={(e) => setFilters(prev => ({ ...prev, pageSize: Number(e.target.value), currentPage: 1 }))}
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
                <button onClick={openCreate} className="btn-primary flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Nouveau
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-16 shadow-sm">
                <LoadingSpinner />
              </div>
            ) : visibleKeys.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--border2)] bg-[var(--surface)] p-12 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <CalendarDays className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">Aucun element agenda</h3>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Crée un rendez-vous ou un événement pour commencer à organiser ton planning.
                </p>
                <button onClick={openCreate} className="btn-primary mt-5 inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Ajouter un element
                </button>
              </div>
            ) : visibleKeys.map((dateKey) => {
              const dayItems = groupedItems[dateKey] || []

              return (
                <article key={dateKey} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
                  <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface2)]/70 px-5 py-4">
                    <div>
                      <h3 className="text-sm font-semibold capitalize text-[var(--text-primary)]">
                        {formatDayLabel(dateKey)}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">{dayItems.length} element(s)</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedDate && (
                        <button
                          type="button"
                          onClick={() => setSelectedDate('')}
                          className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface2)]"
                        >
                          Voir tout
                        </button>
                      )}
                      <div className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                        {new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(`${dateKey}T12:00:00`))}
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {dayItems.map((item) => (
                      <div key={item.id} className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-[var(--surface2)] md:flex-row md:items-center md:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                          <div className={`mt-1 h-3 w-3 rounded-full ${item.type === 'event' ? 'bg-indigo-500' : 'bg-sky-500'}`} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="truncate text-base font-semibold text-[var(--text-primary)]">{item.title}</h4>
                              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${typeTone(item)}`}>
                                {typeLabel(item.type)}
                              </span>
                              <span className="inline-flex items-center rounded-full bg-[var(--surface2)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                                {item.status === 'done' ? 'Termine' : item.status === 'canceled' ? 'Annule' : 'Planifie'}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[var(--text-muted)]">
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-4 w-4" />
                                {formatTime(item.start_at)}{item.end_at ? ` - ${formatTime(item.end_at)}` : ''}
                              </span>
                              {item.location && (
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-4 w-4" />
                                  {item.location}
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start md:self-center">
                          <button type="button" onClick={() => openEdit(item)} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-blue-50 hover:text-blue-700">
                            <Edit className="h-4 w-4" />
                            Modifier
                          </button>
                          <button type="button" onClick={() => handleDelete(item.id, item.title)} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-red-50 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                            Supprimer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>

      <Pagination
        currentPage={filters.currentPage}
        totalPages={totalPages}
        total={total}
        pageSize={filters.pageSize}
        startItem={startItem}
        endItem={endItem}
        onPageChange={(page) => setFilters(prev => ({ ...prev, currentPage: page }))}
        onPageSizeChange={(size) => setFilters(prev => ({ ...prev, pageSize: size, currentPage: 1 }))}
      />

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-[var(--surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-gradient-to-r from-indigo-50 to-sky-50 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">{editingItem ? 'Modifier' : 'Nouveau'} element</h2>
                <p className="text-sm text-[var(--text-secondary)]">Agenda gratuit pour rendez-vous et evenements.</p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--surface)]/80">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 px-6 py-5 grid-cols-1 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Titre *</label>
                <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Type</label>
                <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="appointment">Rendez-vous</option>
                  <option value="event">Evenement</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Debut *</label>
                <input
                  type="datetime-local"
                  className="input-field"
                  value={form.start_at}
                  min={!editingItem ? minDateTime : undefined}
                  onChange={(e) => setForm({ ...form, start_at: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Fin</label>
                <input
                  type="datetime-local"
                  className="input-field"
                  value={form.end_at}
                  min={form.start_at || minDateTime}
                  onChange={(e) => setForm({ ...form, end_at: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Lieu</label>
                <input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Rappel (min)</label>
                <input type="number" min="0" className="input-field" value={form.reminder_minutes} onChange={(e) => setForm({ ...form, reminder_minutes: e.target.value })} />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Client</label>
                <select className="input-field" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Aucun</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.firstname} {c.lastname} {c.company_name ? `- ${c.company_name}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Affecte a</label>
                <select className="input-field" value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}>
                  <option value="">Aucun</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstname} {emp.lastname}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Statut</label>
                <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="scheduled">Planifie</option>
                  <option value="done">Termine</option>
                  <option value="canceled">Annule</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm md:col-span-2">
                <input
                  type="checkbox"
                  checked={form.all_day}
                  onChange={(e) => setForm({ ...form, all_day: e.target.checked })}
                />
                Toute la journee
              </label>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea className="input-field" rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 border-t border-[var(--border)] pt-4">
                <button type="button" onClick={closeModal} className="btn-secondary">Annuler</button>
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  {editingItem ? 'Mettre a jour' : 'Creer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
