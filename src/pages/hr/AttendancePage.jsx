import { useState, useEffect } from 'react'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { Clock, LogIn, LogOut, AlertTriangle } from 'lucide-react'

export default function AttendancePage() {
  const [todayAttendance, setTodayAttendance] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEmployee, setSelectedEmployee] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/attendance/today'),
      api.get('/employees?limit=100')
    ]).then(([attRes, empRes]) => {
      setTodayAttendance(attRes.data)
      setEmployees(empRes.data.data)
    }).catch(err => {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    }).finally(() => setLoading(false))
  }, [])

  const handleCheckIn = async () => {
    if (!selectedEmployee) { toast.error('Sélectionnez un employé'); return }
    try {
      await api.post('/attendance/check_in', { employee_id: parseInt(selectedEmployee) })
      toast.success('Pointage entrée enregistré')
      setSelectedEmployee('')
      const res = await api.get('/attendance/today')
      setTodayAttendance(res.data)
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const handleCheckOut = async (employeeId) => {
    try {
      await api.post('/attendance/check_out', { employee_id: employeeId })
      toast.success('Pointage sortie enregistré')
      const res = await api.get('/attendance/today')
      setTodayAttendance(res.data)
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  if (loading) return <LoadingSpinner size="lg" />
  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Pointage - Aujourd'hui</h1>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les pointages</p>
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
        <h1 className="text-2xl font-bold">Pointage - Aujourd'hui</h1>
        <Clock className="w-6 h-6 text-[var(--text-subtle)]" />
      </div>

      <div className="card">
        <h3 className="font-semibold mb-3">Nouveau pointage</h3>
        <div className="flex gap-3">
          <select className="input-field flex-1" value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)}>
            <option value="">Sélectionner un employé</option>
            {employees.filter(e => e.active).map(e => (
              <option key={e.id} value={e.id}>{e.firstname} {e.lastname} - {e.position}</option>
            ))}
          </select>
          <button onClick={handleCheckIn} className="btn-primary flex items-center gap-2">
            <LogIn className="w-4 h-4" /> Entrée
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Présences du jour</h3>
        {todayAttendance.length === 0 ? (
          <p className="text-[var(--text-subtle)] text-center py-4">Aucun pointage aujourd'hui</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-[var(--text-muted)]">
                  <th className="pb-3">Employé</th>
                  <th className="pb-3">Poste</th>
                  <th className="pb-3">Entrée</th>
                  <th className="pb-3">Sortie</th>
                  <th className="pb-3">Statut</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {todayAttendance.map(a => (
                  <tr key={a.id} className="border-b border-[var(--border)]">
                    <td className="py-3 font-medium">{a.firstname} {a.lastname}</td>
                    <td className="py-3 text-sm">{a.position}</td>
                    <td className="py-3">{a.check_in}</td>
                    <td className="py-3">{a.check_out || '-'}</td>
                    <td className="py-3">
                      <span className={`badge ${a.status === 'present' ? 'badge-success' : a.status === 'late' ? 'badge-warning' : a.status === 'absent' ? 'badge-danger' : 'badge-info'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3">
                      {!a.check_out && (
                        <button onClick={() => handleCheckOut(a.employee_id)}
                          className="btn-secondary text-sm flex items-center gap-1">
                          <LogOut className="w-3 h-3" /> Sortie
                        </button>
                      )}
                    </td>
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
