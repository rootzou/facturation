import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { UserPlus } from 'lucide-react'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ firstname: '', lastname: '', email: '', password: '', company_name: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register(form)
      toast.success('Compte créé avec succès')
      navigate('/')
    } catch (err) {
      toast.error(err?.message || "Erreur lors de l'inscription")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-4">
      <div className="orbit-glow-bg" />
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#06b6d4] flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">S</span>
          </div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] to-[#06b6d4]">SaaS Pro</h1>
          <p className="text-[var(--text-muted)] mt-2">Créez votre compte</p>
        </div>
        <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] p-8">
          <h2 className="text-xl font-semibold mb-6 text-[var(--text-primary)]">Inscription</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Prénom</label>
                <input type="text" className="input-field" value={form.firstname}
                  onChange={e => setForm({ ...form, firstname: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Nom</label>
                <input type="text" className="input-field" value={form.lastname}
                  onChange={e => setForm({ ...form, lastname: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Entreprise</label>
              <input type="text" className="input-field" value={form.company_name}
                onChange={e => setForm({ ...form, company_name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Email</label>
              <input type="email" className="input-field" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Mot de passe</label>
              <input type="password" className="input-field" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              <UserPlus className="w-4 h-4" /> {loading ? 'Inscription...' : 'Créer mon compte'}
            </button>
          </form>
          <p className="text-center text-sm text-[var(--text-muted)] mt-6">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-[#7c3aed] hover:text-[#8b5cf6] hover:underline font-medium">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
