import { useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import {
  CreditCard, Building2, ExternalLink, X, Loader2,
  CheckCircle, Clock, AlertTriangle, Copy, ArrowRight, Calendar, Landmark
} from 'lucide-react'

const PAYMENT_METHODS = [
  { id: 'card', label: 'Carte bancaire', icon: CreditCard, desc: 'Paiement securise via Paymee (CB/Mastercard/Visa/D17)' },
  { id: 'bank_transfer', label: 'Virement bancaire', icon: Building2, desc: 'Virement manuel, active apres confirmation par l\'administrateur' },
]

export default function SubscriptionPaymentModal({ plan, billingCycle, onClose, onSuccess }) {
  const [method, setMethod] = useState('card')
  const [step, setStep] = useState('choose')
  const [loading, setLoading] = useState(false)
  const [paymentResult, setPaymentResult] = useState(null)
  const [copied, setCopied] = useState(false)

  // Transfer declaration fields
  const [bankName, setBankName] = useState('')
  const [transferDate, setTransferDate] = useState(new Date().toISOString().split('T')[0])
  const [transferNotes, setTransferNotes] = useState('')

  const amount = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly
  const cycleLabel = billingCycle === 'yearly' ? 'annuel' : 'mensuel'

  const handleInitiate = async () => {
    setLoading(true)
    try {
      const res = await api.post('/subscription-payments/initiate', {
        plan_id: plan.id,
        billing_cycle: billingCycle,
        payment_method: method,
      })
      const data = res?.data ?? res

      if (method === 'card') {
        setPaymentResult(data)
        setStep('processing')
        window.open(data.payment_url, '_blank')
      } else {
        setPaymentResult(data)
        setStep('bank_details')
      }
    } catch (err) {
      toast.error(err?.message || 'Erreur de paiement')
      setStep('error')
    } finally {
      setLoading(false)
    }
  }

  const handleDeclareTransfer = async () => {
    if (!bankName.trim()) {
      toast.error('Veuillez saisir le nom de votre banque')
      return
    }
    setLoading(true)
    try {
      await api.post(`/subscription-payments/${paymentResult.payment_id}/declare-transfer`, {
        bank_name: bankName.trim(),
        transfer_date: transferDate,
        notes: transferNotes.trim(),
      })
      setStep('declared')
    } catch (err) {
      toast.error(err?.message || 'Erreur lors de la declaration')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="w-full max-w-lg bg-[var(--surface)] rounded-2xl shadow-2xl border border-[var(--border)]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-bold">Paiement abonnement</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--hover-bg)]">
            <X className="w-5 h-5 text-[var(--text-muted)]" />
          </button>
        </div>

        <div className="px-6 py-4 bg-[#7c3aed]/5 border-b border-[var(--border)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--text-secondary)]">{plan.name}</p>
              <p className="text-xs text-[var(--text-muted)]">Abonnement {cycleLabel}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#7c3aed]">{amount} TND</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          {step === 'choose' && (
            <>
              <p className="text-sm text-[var(--text-muted)]">Choisissez votre mode de paiement</p>
              <div className="space-y-3">
                {PAYMENT_METHODS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setMethod(m.id)}
                    className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                      method === m.id
                        ? 'border-[#7c3aed] bg-[#7c3aed]/5'
                        : 'border-[var(--border)] hover:border-[var(--border2)]'
                    }`}
                  >
                    <div className={`p-2.5 rounded-lg ${method === m.id ? 'bg-[#7c3aed] text-white' : 'bg-[var(--surface2)] text-[var(--text-muted)]'}`}>
                      <m.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{m.label}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{m.desc}</p>
                    </div>
                    {method === m.id && <CheckCircle className="w-5 h-5 text-[#7c3aed] flex-shrink-0" />}
                  </button>
                ))}
              </div>
              <button onClick={handleInitiate} disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                {loading ? 'Traitement...' : `Payer ${amount} TND`}
              </button>
            </>
          )}

          {step === 'processing' && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 flex items-center justify-center">
                <Clock className="w-8 h-8 text-amber-600" />
              </div>
              <div>
                <p className="font-semibold">Paiement en cours...</p>
                <p className="text-sm text-[var(--text-muted)] mt-1">Une nouvelle fenetre s'est ouverte pour le paiement securise</p>
              </div>
              <a
                href={paymentResult?.payment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary inline-flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" /> Rouvrir la page de paiement
              </a>
              <p className="text-xs text-[var(--text-subtle)]">
                Reference: {paymentResult?.reference}
              </p>
              <button onClick={onSuccess} className="btn-primary w-full">
                J'ai termine le paiement
              </button>
            </div>
          )}

          {step === 'bank_details' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#7c3aed]/10 border border-[#7c3aed]/20">
                <div className="flex items-center gap-2 mb-1">
                  <Building2 className="w-5 h-5 text-[#7c3aed]" />
                  <p className="font-semibold text-sm">1. Effectuez le virement</p>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Virez le montant exact depuis votre banque. Utilisez la reference ci-dessous comme motif.
                </p>
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-[var(--surface2)]">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--text-muted)]">Montant</span>
                  <span className="font-bold text-lg">{Number(paymentResult?.amount).toFixed(2)} TND</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--text-muted)]">Reference</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold">{paymentResult?.reference}</span>
                    <button onClick={() => handleCopy(paymentResult?.reference)} className="p-1 hover:bg-[var(--hover-bg)] rounded">
                      {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                    </button>
                  </div>
                </div>
                <hr className="border-[var(--border)]" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Beneficiaire</span>
                    <span className="font-medium">{paymentResult?.bank_info?.bank_holder}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Banque</span>
                    <span className="font-medium">{paymentResult?.bank_info?.bank_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">IBAN</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">{paymentResult?.bank_info?.bank_iban}</span>
                      <button onClick={() => handleCopy(paymentResult?.bank_info?.bank_iban)} className="p-1 hover:bg-[var(--hover-bg)] rounded">
                        <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">BIC</span>
                    <span className="font-mono">{paymentResult?.bank_info?.bank_bic}</span>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-subtle)] bg-[var(--surface)] p-3 rounded-lg">
                  {paymentResult?.instructions}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-2 mb-1">
                  <ArrowRight className="w-5 h-5 text-amber-600" />
                  <p className="font-semibold text-amber-800 text-sm">2. Declarez le virement</p>
                </div>
                <p className="text-xs text-amber-700">
                  Apres avoir effectue le virement, remplissez ce formulaire pour prevenir l'administrateur.
                  Envoyez aussi le justificatif par WhatsApp ou Email a l'administrateur.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                    Banque emettrice <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
                    <input
                      className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface)]"
                      placeholder="Ex: Amen Bank, BNA, BIAT..."
                      value={bankName}
                      onChange={e => setBankName(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                    Date du virement
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-subtle)]" />
                    <input
                      type="date"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface)]"
                      value={transferDate}
                      onChange={e => setTransferDate(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                    Notes (optionnel)
                  </label>
                  <textarea
                    className="w-full px-3 py-2 text-sm border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] outline-none bg-[var(--surface)] resize-none"
                    rows="2"
                    placeholder="Informations complementaires..."
                    value={transferNotes}
                    onChange={e => setTransferNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-700">
                <strong>Important :</strong> Envoyez une capture d'ecran ou le recu du virement a l'administrateur
                par <strong>WhatsApp</strong> ou <strong>Email</strong> pour confirmer votre paiement.
              </div>

              <button
                onClick={handleDeclareTransfer}
                disabled={loading}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {loading ? 'Traitement...' : 'Declarer le virement'}
              </button>
            </div>
          )}

          {step === 'declared' && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-lg">Virement declare avec succes</p>
                <p className="text-sm text-[var(--text-muted)] mt-2">
                  Reference: <span className="font-mono font-bold">{paymentResult?.reference}</span>
                </p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 text-left space-y-2">
                <p><strong>Prochaines etapes :</strong></p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Envoyez le justificatif de virement (capture d'ecran, recu) a l'administrateur</li>
                  <li>WhatsApp : <span className="font-mono">+216 XX XXX XXX</span></li>
                  <li>Email : <span className="font-mono">admin@saaspro.tn</span></li>
                  <li>L'administrateur verifiera et activera votre abonnement</li>
                  <li>Vous recevrez une notification des l'activation</li>
                </ol>
              </div>
              <button onClick={onSuccess} className="btn-primary w-full">
                J'ai compris
              </button>
            </div>
          )}

          {step === 'error' && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <p className="font-semibold">Erreur de paiement</p>
                <p className="text-sm text-[var(--text-muted)] mt-1">Veuillez reessayer ou contacter le support</p>
              </div>
              <button onClick={() => setStep('choose')} className="btn-primary w-full">
                Reessayer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
