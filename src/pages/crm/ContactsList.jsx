import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Plus, Search, Edit, Trash2, Star, Mail, Phone, AlertTriangle } from 'lucide-react'

export default function ContactsList() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => { loadContacts() }, [currentPage, pageSize, search])

  const loadContacts = async () => {
    setLoading(true)
    setError('')
    try {
      const offset = (currentPage - 1) * pageSize
      const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) })
      if (search.trim()) params.set('search', search.trim())

      const res = await api.get(`/contacts?${params.toString()}`)
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setContacts(Array.isArray(rows) ? rows : [])
      setTotal(Number(payload?.data?.total ?? payload?.total ?? 0))
    } catch (err) {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer le contact "${name}" ?`)) return
    try {
      await api.delete(`/contacts/${id}`)
      toast.success('Contact supprime')
      loadContacts()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const getClientName = (c) => {
    const parts = [c.client_firstname, c.client_lastname].filter(Boolean)
    if (parts.length) return parts.join(' ')
    return c.client_company || 'Sans client'
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Contacts</h1>
        <Link to="/contacts/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau contact
        </Link>
      </div>

      <div className="card space-y-4">
        <div className="flex flex-nowrap items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
            <input
              className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface2)] focus:bg-[var(--surface)] transition-colors"
              placeholder="Rechercher..."
              value={search}
              onChange={e => { setCurrentPage(1); setSearch(e.target.value) }}
            />
          </div>
          <div className="ml-auto text-xs text-[var(--text-subtle)] flex-shrink-0 whitespace-nowrap">
            {total > 0 ? `${total} contact(s)` : 'Aucun'}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les contacts</p>
            <button onClick={loadContacts} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] table-fixed">
                <thead>
                  <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Nom</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Poste</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Email</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Telephone</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap border-r border-[var(--border)]">Client lie</th>
                    <th className="py-3 px-4 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap text-center w-[100px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.length === 0 ? (
                    <tr><td colSpan="6" className="py-12 text-center text-[var(--text-subtle)]">Aucun contact</td></tr>
                  ) : contacts.map(c => (
                    <tr key={c.id} className="border-b border-[var(--border)] hover:bg-blue-50 transition-colors">
                      <td className="py-3 px-4 border-r border-[var(--border)]">
                        <div className="flex items-center gap-2">
                          {c.is_primary == 1 && (
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                          )}
                          <div>
                            <p className="font-medium text-[var(--text-primary)] text-sm">{c.firstname} {c.lastname}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-[var(--text-secondary)] border-r border-[var(--border)]">{c.position || '-'}</td>
                      <td className="py-3 px-4 border-r border-[var(--border)]">
                        {c.email ? (
                          <a href={`mailto:${c.email}`} className="text-sm text-[#7c3aed] hover:underline flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {c.email}
                          </a>
                        ) : <span className="text-[var(--text-subtle)] text-sm">-</span>}
                      </td>
                      <td className="py-3 px-4 border-r border-[var(--border)]">
                        {c.phone ? (
                          <a href={`tel:${c.phone}`} className="text-sm text-[var(--text-secondary)] flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {c.phone}
                          </a>
                        ) : <span className="text-[var(--text-subtle)] text-sm">-</span>}
                      </td>
                      <td className="py-3 px-4 text-sm text-[var(--text-secondary)] border-r border-[var(--border)]">{getClientName(c)}</td>
                      <td className="py-3 px-4 text-sm text-[var(--text-subtle)] whitespace-nowrap text-center">
                        <div className="flex gap-2 justify-center">
                          <Link to={`/contacts/${c.id}/edit`} className="p-1 text-[#7c3aed] hover:bg-[#7c3aed]/10 rounded">
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button onClick={() => handleDelete(c.id, `${c.firstname} ${c.lastname}`)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              total={total}
              pageSize={pageSize}
              startItem={startItem}
              endItem={endItem}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1) }}
            />
          </>
        )}
      </div>
    </div>
  )
}
