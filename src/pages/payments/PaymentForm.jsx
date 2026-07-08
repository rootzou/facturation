import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react'
import { PAYMENT_METHODS } from '../../utils/constants'

export default function PaymentForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedInvoiceId = searchParams.get('invoice_id')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [invoices, setInvoices] = useState([])
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [invoiceSummary, setInvoiceSummary] = useState(null)

  const [form, setForm] = useState({
    invoice_id: preselectedInvoiceId || '',
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'bank_transfer',
    reference: '',
    notes: '',
  })

  useEffect(() => {
    loadInvoices()
  }, [])

  useEffect(() => {
    if (form.invoice_id) {
      loadInvoiceSummary(form.invoice_id)
    } else {
      setSelectedInvoice(null)
      setInvoiceSummary(null)
    }
  }, [form.invoice_id])

  const loadInvoices = async () => {
    try {
      const res = await api.get('/invoices?limit=200')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      setInvoices(Array.isArray(rows) ? rows : [])
    } catch (err) {
      const message = err?.message || 'Erreur lors du chargement des factures'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const loadInvoiceSummary = async (invoiceId) => {
    try {
      const res = await api.get(`/payments/summary/${invoiceId}`)
      const payload = res?.data ?? res
      const summary = payload?.data ?? payload
      setInvoiceSummary(summary)

      const invoice = invoices.find(i => i.id == invoiceId)
      setSelectedInvoice(invoice)

      if (summary && summary.remaining > 0) {
        setForm(prev => ({ ...prev, amount: summary.remaining.toFixed(2) }))
      }
    } catch (err) {
      setInvoiceSummary(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.invoice_id) { toast.error('Facture requise'); return }
    if (!form.amount || parseFloat(form.amount) <= 0) { toast.error('Montant invalide'); return }
    if (!form.payment_date) { toast.error('Date requise'); return }

    setSaving(true)
    try {
      await api.post('/payments', form)
      toast.success('Paiement enregistre')
      if (form.invoice_id) {
        navigate(`/invoices/${form.invoice_id}`)
      } else {
        navigate('/payments')
      }
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/payments')} className="p-2 hover:bg-[var(--surface2)] rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Paiement</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger le formulaire</p>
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
        <button
          onClick={() => navigate(preselectedInvoiceId ? `/invoices/${preselectedInvoiceId}` : '/payments')}
          className="p-2 hover:bg-[var(--surface2)] rounded-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">Nouveau paiement</h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">Facture *</label>
          <select
            className="input-field"
            value={form.invoice_id}
            onChange={(e) => setForm({ ...form, invoice_id: e.target.value })}
            required
          >
            <option value="">Selectionner une facture...</option>
            {invoices.map(inv => {
              const label = inv.type === 'purchase'
                ? `${inv.number} - ${inv.supplier_name || 'Fournisseur'}`
                : `${inv.number} - ${inv.client_firstname || ''} ${inv.client_lastname || ''}${inv.client_company ? ' (' + inv.client_company + ')' : ''}`
              return (
                <option key={inv.id} value={inv.id}>
                  {label} ({Number(inv.total).toFixed(2)} TND)
                </option>
              )
            })}
          </select>
        </div>

        {invoiceSummary && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-[var(--surface2)] rounded-lg border border-[var(--border)] text-center">
              <p className="text-xs text-[var(--text-muted)] mb-1">Total facture</p>
              <p className="text-lg font-bold text-[var(--text-primary)]">{Number(invoiceSummary.invoice_total).toFixed(2)} <span className="text-xs font-normal">TND</span></p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg border border-green-100 text-center">
              <p className="text-xs text-[var(--text-muted)] mb-1">Deja paye</p>
              <p className="text-lg font-bold text-green-700">{Number(invoiceSummary.total_paid).toFixed(2)} <span className="text-xs font-normal">TND</span></p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-center">
              <p className="text-xs text-[var(--text-muted)] mb-1">Reste a payer</p>
              <p className="text-lg font-bold text-blue-700">{Number(invoiceSummary.remaining).toFixed(2)} <span className="text-xs font-normal">TND</span></p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Montant (TND) *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              className="input-field"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            {invoiceSummary && invoiceSummary.remaining > 0 && (
              <button
                type="button"
                onClick={() => setForm({ ...form, amount: invoiceSummary.remaining.toFixed(2) })}
                className="mt-1 text-xs text-[#7c3aed] hover:underline"
              >
                Payer le reste ({Number(invoiceSummary.remaining).toFixed(2)} TND)
              </button>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date de paiement *</label>
            <input
              type="date"
              className="input-field"
              value={form.payment_date}
              onChange={(e) => setForm({ ...form, payment_date: e.target.value })}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Mode de paiement</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 sm:grid-cols-5 gap-2">
            {Object.entries(PAYMENT_METHODS).map(([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => setForm({ ...form, payment_method: key })}
                className={`p-3 rounded-lg border-2 text-center transition-all text-sm font-medium ${
                  form.payment_method === key
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-[var(--border)] bg-[var(--surface2)] text-[var(--text-secondary)] hover:border-[var(--border2)]'
                }`}
              >
                {val.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Reference</label>
          <input
            className="input-field"
            placeholder="Numero de cheque, reference de virement..."
            value={form.reference}
            onChange={(e) => setForm({ ...form, reference: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Notes</label>
          <textarea
            className="input-field"
            rows="2"
            placeholder="Notes internes..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(preselectedInvoiceId ? `/invoices/${preselectedInvoiceId}` : '/payments')}
            className="btn-secondary"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> {saving ? 'Enregistrement...' : 'Enregistrer le paiement'}
          </button>
        </div>
      </form>
    </div>
  )
}
