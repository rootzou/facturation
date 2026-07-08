import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { Search, AlertTriangle, Trash2, Check, X, Users } from 'lucide-react'

export default function AdminCompanies() {
  const { user } = useAuth()
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(15)

  useEffect(() => { loadCompanies() }, [page, limit, search])

  const loadCompanies = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: String(limit), offset: String((page - 1) * limit) })
      if (search) params.set('search', search)
      const res = await api.get(`/admin/companies?${params}`)
      const payload = res?.data ?? res
      setCompanies(Array.isArray(payload?.data) ? payload.data : [])
      setTotal(Number(payload?.total ?? 0))
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (id, name) => {
    try {
      const res = await api.post(`/admin/companies/${id}/toggle`)
      const d = res?.data ?? res
      toast.success(d?.active ? `${name} activee` : `${name} desactivee`)
      loadCompanies()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer definitivement "${name}" et toutes ses donnees ?`)) return
    try {
      await api.delete(`/admin/companies/${id}/delete`)
      toast.success('Societe supprimee')
      loadCompanies()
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
        <h1 className="text-2xl font-bold">Societes</h1>
        <div className="text-sm text-[var(--text-muted)]">{total} societe(s)</div>
      </div>

      <div className="card space-y-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
          <input className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--surface2)] focus:ring-2 focus:ring-[#7c3aed] outline-none" placeholder="Rechercher..." value={search} onChange={e => { setPage(1); setSearch(e.target.value) }} />
        </div>

        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b-2 border-[var(--border)] text-left bg-[var(--surface2)]">
                  <th className="py-3 px-4 text-sm font-semibold">Societe</th>
                  <th className="py-3 px-4 text-sm font-semibold">Email</th>
                  <th className="py-3 px-4 text-sm font-semibold">Utilisateurs</th>
                  <th className="py-3 px-4 text-sm font-semibold">Plan</th>
                  <th className="py-3 px-4 text-sm font-semibold">Statut abo.</th>
                  <th className="py-3 px-4 text-sm font-semibold">Actif</th>
                  <th className="py-3 px-4 text-sm font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.length === 0 ? (
                  <tr><td colSpan="7" className="py-12 text-center text-[var(--text-subtle)]">Aucune societe</td></tr>
                ) : companies.map(c => (
                  <tr key={c.id} className="border-b border-[var(--border)] hover:bg-[var(--hover-bg)]">
                    <td className="py-3 px-4 text-sm font-medium">{c.name}</td>
                    <td className="py-3 px-4 text-sm text-[var(--text-muted)]">{c.email || '-'}</td>
                    <td className="py-3 px-4 text-sm">{c.user_count}</td>
                    <td className="py-3 px-4 text-sm">{c.plan_name || '-'}</td>
                    <td className="py-3 px-4 text-sm">{c.sub_status || '-'}</td>
                    <td className="py-3 px-4">{c.active ? <span className="text-green-600"><Check className="w-4 h-4" /></span> : <span className="text-red-600"><X className="w-4 h-4" /></span>}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button onClick={() => handleToggle(c.id, c.name)} className="p-1.5 hover:bg-[var(--hover-bg)] rounded" title={c.active ? 'Desactiver' : 'Activer'}>{c.active ? <X className="w-4 h-4 text-amber-600" /> : <Check className="w-4 h-4 text-green-600" />}</button>
                      {c.id !== 1 && <button onClick={() => handleDelete(c.id, c.name)} className="p-1.5 hover:bg-red-50 rounded text-red-500" title="Supprimer"><Trash2 className="w-4 h-4" /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} total={total} pageSize={limit} startItem={(page - 1) * limit + 1} endItem={Math.min(page * limit, total)} onPageChange={setPage} onPageSizeChange={s => { setLimit(s); setPage(1) }} />
      </div>
    </div>
  )
}
