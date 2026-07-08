import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import SubscriptionPaymentModal from '../../components/subscription/SubscriptionPaymentModal'
import toast from 'react-hot-toast'
import { Check, CreditCard, AlertTriangle, History } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function PlansPage() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [changing, setChanging] = useState(null)
  const [error, setError] = useState('')
  const [showPayment, setShowPayment] = useState(null)
  const { subscription, company, loadUser } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const paymentStatus = searchParams.get('payment')
    if (paymentStatus === 'success') {
      toast.success('Paiement par carte confirme ! Abonnement active.')
      navigate('/plans', { replace: true })
      loadUser()
    } else if (paymentStatus === 'failed') {
      toast.error('Paiement par carte echoue. Veuillez reessayer.')
      navigate('/plans', { replace: true })
    }
  }, [])

  useEffect(() => {
    api.get('/plans').then(res => {
      setPlans(res.data)
    }).catch(err => {
      const message = err?.message || 'Erreur de chargement'
      setError(message)
      toast.error(message)
    }).finally(() => setLoading(false))
  }, [])

  const handleChangePlan = async (planId) => {
    if (!company) return
    setChanging(planId)
    try {
      await api.put(`/companies/change_plan/${company.id}`, { plan_id: planId })
      toast.success('Plan changé avec succès')
      await loadUser()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setChanging(null)
    }
  }

  const handleChoosePlan = (plan) => {
    const amount = subscription?.billing_cycle === 'yearly' ? plan.price_yearly : plan.price_monthly
    if (amount > 0) {
      setShowPayment(plan)
    } else {
      handleChangePlan(plan.id)
    }
  }

  const handlePaymentSuccess = () => {
    setShowPayment(null)
    toast.success('Paiement initie avec succes')
    loadUser()
  }

  const isCurrentPlan = (plan) => subscription?.plan_id === plan.id || subscription?.plan_code === plan.code

  if (loading) return <LoadingSpinner size="lg" />
  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Abonnement</h1>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger les plans</p>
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
        <div>
          <h1 className="text-2xl font-bold">Abonnement</h1>
          <p className="text-[var(--text-muted)]">Choisissez le plan adapté à votre entreprise</p>
        </div>
        <button onClick={() => navigate('/plans/history')} className="btn-secondary flex items-center gap-2 text-sm">
          <History className="w-4 h-4" /> Historique
        </button>
      </div>

      {subscription && (
        <div className="bg-[#7c3aed]/10 border border-[#7c3aed]/30 rounded-xl p-4 mb-4">
          <p className="text-sm text-[#6d28d9]">
            Plan actuel : <strong>{subscription.plan_name}</strong> ({subscription.billing_cycle})
            - Statut : {subscription.status}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map(plan => {
          const modules = plan.modules ? (typeof plan.modules === 'string' ? JSON.parse(plan.modules) : plan.modules) : []
          const current = isCurrentPlan(plan)

          return (
            <div key={plan.id} className={`card flex flex-col ${current ? 'ring-2 ring-primary-500' : ''}`}>
              <div className="mb-4">
                <h3 className="text-lg font-bold">{plan.name}</h3>
                <p className="text-sm text-[var(--text-muted)] mt-1">{plan.description}</p>
              </div>
              <div className="mb-6">
                <p className="text-3xl font-bold text-[#7c3aed]">{plan.price_monthly} TND</p>
                <p className="text-sm text-[var(--text-muted)]">/ mois</p>
                {plan.price_yearly > 0 && (
                  <p className="text-xs text-[var(--text-subtle)] mt-1">{plan.price_yearly} TND / an (éco. {Math.round((1 - plan.price_yearly / (plan.price_monthly * 12)) * 100)}%)</p>
                )}
              </div>
              <ul className="space-y-2 mb-6 flex-1">
                <li className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" /> {plan.max_users} utilisateur{plan.max_users > 1 ? 's' : ''}
                </li>
                {modules.map(m => (
                  <li key={m} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {m === 'invoices' ? 'Facturation' : m === 'crm' ? 'CRM' : m === 'hr' ? 'RH' : m}
                  </li>
                ))}
                {plan.max_clients > 0 && (
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" /> Jusqu'à {plan.max_clients} clients
                  </li>
                )}
                {plan.max_employees > 0 && (
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" /> Jusqu'à {plan.max_employees} employés
                  </li>
                )}
              </ul>
              <button
                onClick={() => handleChoosePlan(plan)}
                disabled={current || changing === plan.id}
                className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                  current
                    ? 'bg-[var(--surface2)] text-[var(--text-subtle)] cursor-default'
                    : 'btn-primary'
                }`}
              >
                {changing === plan.id ? 'Changement...' : current ? 'Plan actuel' : 'Choisir ce plan'}
              </button>
            </div>
          )
        })}
      </div>

      {showPayment && (
        <SubscriptionPaymentModal
          plan={showPayment}
          billingCycle={subscription?.billing_cycle || 'monthly'}
          onClose={() => setShowPayment(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}
