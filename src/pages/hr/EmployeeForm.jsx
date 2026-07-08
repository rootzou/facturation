import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react'
import { CONTRACT_TYPES } from '../../utils/constants'

export default function EmployeeForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState('')
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState({
    firstname: '', lastname: '', email: '', phone: '', position: '',
    employee_code: '', department_id: '', hire_date: new Date().toISOString().split('T')[0],
    salary: 0, salary_type: 'monthly', contract_type: 'cdi',
    address: '', emergency_contact: '', emergency_phone: ''
  })

  useEffect(() => {
    api.get('/departments').then(r => setDepartments(r.data.data)).catch(err => { const m = err?.message || 'Erreur'; setError(m); toast.error(m) })
    if (isEdit) {
      api.get(`/employees/${id}`).then(res => {
        const e = res.data
        setForm({
          firstname: e.firstname, lastname: e.lastname, email: e.email || '', phone: e.phone || '',
          position: e.position || '', employee_code: e.employee_code || '',
          department_id: e.department_id || '', hire_date: e.hire_date,
          salary: e.salary, salary_type: e.salary_type, contract_type: e.contract_type,
          address: e.address || '', emergency_contact: e.emergency_contact || '', emergency_phone: e.emergency_phone || ''
        })
        setLoading(false)
      }).catch(() => { setError('Employe introuvable'); toast.error('Employe introuvable') })
    }
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.firstname || !form.lastname) { toast.error('Prénom et nom requis'); return }
    try {
      if (isEdit) {
        await api.post(`/employees/${id}/edit`, form)
        toast.success('Employé mis à jour')
      } else {
        await api.post('/employees', form)
        toast.success('Employé créé')
      }
      navigate('/employees')
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  if (loading) return <LoadingSpinner size="lg" />
  if (error) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/employees')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Employe</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger l'employe</p>
            <button onClick={() => window.location.reload()} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/employees')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Modifier' : 'Nouvel'} employé</h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Prénom *</label>
            <input className="input-field" value={form.firstname} onChange={e => setForm({ ...form, firstname: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nom *</label>
            <input className="input-field" value={form.lastname} onChange={e => setForm({ ...form, lastname: e.target.value })} required />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Code employé</label>
            <input className="input-field" value={form.employee_code} onChange={e => setForm({ ...form, employee_code: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Département</label>
            <select className="input-field" value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })}>
              <option value="">Aucun</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Téléphone</label>
            <input className="input-field" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Poste</label>
          <input className="input-field" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Date d'embauche</label>
            <input type="date" className="input-field" value={form.hire_date} onChange={e => setForm({ ...form, hire_date: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type de contrat</label>
            <select className="input-field" value={form.contract_type} onChange={e => setForm({ ...form, contract_type: e.target.value })}>
              {CONTRACT_TYPES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Salaire de base</label>
            <input type="number" step="0.01" className="input-field" value={form.salary}
              onChange={e => setForm({ ...form, salary: parseFloat(e.target.value) || 0 })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type de salaire</label>
            <select className="input-field" value={form.salary_type} onChange={e => setForm({ ...form, salary_type: e.target.value })}>
              <option value="monthly">Mensuel</option>
              <option value="hourly">Horaire</option>
              <option value="daily">Journalier</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contact urgence</label>
            <input className="input-field" value={form.emergency_contact} onChange={e => setForm({ ...form, emergency_contact: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Adresse</label>
          <textarea className="input-field" rows="2" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/employees')} className="btn-secondary">Annuler</button>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {isEdit ? 'Mettre à jour' : 'Créer'}
          </button>
        </div>
      </form>
    </div>
  )
}
