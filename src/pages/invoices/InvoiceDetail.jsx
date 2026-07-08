import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import InvoicePrintable from '../../components/invoices/InvoicePrintable'
import toast from 'react-hot-toast'
import { ArrowLeft, Edit, Eye, Download, Printer, Share2, Send, MoreHorizontal, FileText, Plus, Trash2, Banknote, Building2, FileCheck, CreditCard, Circle, AlertTriangle } from 'lucide-react'
import { INVOICE_STATUS, INVOICE_TYPES, PAYMENT_METHODS } from '../../utils/constants'

export default function InvoiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showActions, setShowActions] = useState(false)
  const [payments, setPayments] = useState([])
  const [paymentSummary, setPaymentSummary] = useState(null)
  const actionsRef = useRef(null)
  const printRef = useRef(null)

  useEffect(() => { loadInvoice() }, [id])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setShowActions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const loadInvoice = async () => {
    try {
      setError('')
      const res = await api.get(`/invoices/${id}`)
      setInvoice(res.data)
      loadPayments(id)
    } catch (err) {
      const message = err?.message || 'Facture introuvable'
      setError(message)
      toast.error(message)
    } finally { setLoading(false) }
  }

  const loadPayments = async (invoiceId) => {
    try {
      const res = await api.get(`/payments/invoice/${invoiceId}`)
      const payload = res?.data ?? res
      setPayments(payload?.data?.payments ?? payload?.payments ?? [])
      setPaymentSummary(payload?.data?.summary ?? payload?.summary ?? null)
    } catch {
      setPayments([])
      setPaymentSummary(null)
    }
  }

  const deletePayment = async (paymentId) => {
    if (!confirm('Supprimer ce paiement ?')) return
    try {
      await api.delete(`/payments/${paymentId}`)
      toast.success('Paiement supprime')
      loadPayments(id)
      loadInvoice()
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
  }

  const updateStatus = async (status) => {
    try {
      await api.put(`/invoices/update_status/${id}`, { status })
      toast.success('Statut mis a jour')
      loadInvoice()
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const handlePrint = () => {
    const printContent = printRef.current
    if (!printContent) return

    const printWindow = window.open('', '_blank', 'width=800,height=600')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Facture ${invoice.number}</title>
        <style>
          @page {
            size: A4;
            margin: 10mm;
          }
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            color-adjust: exact;
          }
          @media print {
            body { margin: 0; }
          }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 300);
          };
        </script>
      </body>
      </html>
    `)
    printWindow.document.close()
  }

  const handleDownload = () => {
    handlePrint()
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Lien copie dans le presse-papier')
    } catch {
      toast.error('Impossible de copier le lien')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Supprimer cette facture ? Cette action est irreversible.')) return
    try {
      await api.delete(`/invoices/${id}/delete`)
      toast.success('Facture supprimee')
      navigate('/invoices')
    } catch (err) {
      toast.error(err?.message || 'Erreur lors de la suppression')
    }
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/invoices')} className="p-2 hover:bg-[var(--surface2)] rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
          <h1 className="text-xl font-bold">Facture</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger la facture</p>
            <button onClick={loadInvoice} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!invoice) return null

  const isPurchase = invoice.type === 'purchase'
  const canSend = invoice.status === 'draft'
  const canMarkPaid = invoice.status === 'pending' || invoice.status === 'overdue'
  const canMarkOverdue = invoice.status === 'pending'
  const canCancel = !['cancelled', 'paid', 'refunded'].includes(invoice.status)
  const canAddPayment = !['draft', 'cancelled', 'refunded'].includes(invoice.status) && paymentSummary && paymentSummary.remaining > 0

  const METHOD_ICONS = { cash: Banknote, bank_transfer: Building2, check: FileCheck, credit_card: CreditCard, other: Circle }
  const getPaymentStyle = (method) => {
    const styles = {
      cash: 'badge-success',
      bank_transfer: 'badge-info',
      check: 'bg-purple-100 text-purple-700',
      credit_card: 'bg-orange-100 text-orange-700',
      other: 'bg-[var(--surface2)] text-[var(--text-secondary)]',
    }
    return styles[method] || styles.other
  }

  return (
    <div className="space-y-4">
      {/* Hidden print content */}
      <div ref={printRef} style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <InvoicePrintable invoice={invoice} />
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/invoices')} className="p-2 hover:bg-[var(--surface2)] rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <FileText className="w-6 h-6 text-[#7c3aed]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">{invoice.number}</h1>
              <div className="flex gap-2 mt-1">
                <span className={INVOICE_TYPES[invoice.type]?.color}>{INVOICE_TYPES[invoice.type]?.label}</span>
                <span className={INVOICE_STATUS[invoice.status]?.color}>{INVOICE_STATUS[invoice.status]?.label}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canSend && (
            <button
              onClick={() => updateStatus('pending')}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm"
            >
              <Send className="w-4 h-4" />
              Envoyer
            </button>
          )}

          <Link
            to={`/invoices/${id}/edit`}
            className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm"
            title="Modifier"
          >
            <Edit className="w-4 h-4" />
          </Link>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm"
            title="Imprimer / PDF"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm"
            title="Telecharger PDF"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm"
            title="Partager"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <div className="relative" ref={actionsRef}>
            <button
              onClick={() => setShowActions(!showActions)}
              className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm"
              title="Plus d'actions"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showActions && (
              <div className="absolute right-0 mt-2 w-56 bg-[var(--surface)] rounded-xl shadow-lg border border-[var(--border)] py-1 z-50">
                {canMarkPaid && (
                  <button
                    onClick={() => { updateStatus('paid'); setShowActions(false) }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-green-700 hover:bg-green-50 transition-colors"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#10b981]/15 flex items-center justify-center text-xs">P</span>
                    Marquer comme payee
                  </button>
                )}
                {canMarkOverdue && (
                  <button
                    onClick={() => { updateStatus('overdue'); setShowActions(false) }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-orange-700 hover:bg-orange-50 transition-colors"
                  >
                    <span className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center text-xs">!</span>
                    Marquer en retard
                  </button>
                )}
                {canCancel && (
                  <button
                    onClick={() => { updateStatus('cancelled'); setShowActions(false) }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface2)] transition-colors"
                  >
                    <span className="w-5 h-5 rounded-full bg-[var(--surface2)] flex items-center justify-center text-xs">X</span>
                    Annuler
                  </button>
                )}
                {invoice.status === 'cancelled' && (
                  <button
                    onClick={() => { updateStatus('draft'); setShowActions(false) }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-blue-700 hover:bg-blue-50 transition-colors"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#3b82f6]/15 flex items-center justify-center text-xs">D</span>
                    Reactiver (brouillon)
                  </button>
                )}
                <div className="border-t border-[var(--border)] my-1" />
                <button
                  onClick={() => { handleDelete(); setShowActions(false) }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#ef4444] hover:bg-red-50 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-[#ef4444]/15 flex items-center justify-center text-xs">S</span>
                  Supprimer
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Preview (on screen) */}
      <div className="bg-[var(--surface)] rounded-xl shadow border border-[var(--border)] overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between mb-6">
            <div>
              <h3 className="font-bold text-lg text-[var(--text-primary)]">SaaS Facturation Pro</h3>
              <p className="text-sm text-[var(--text-muted)]">{invoice.company_name}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-[var(--text-subtle)] uppercase tracking-wider">
                {isPurchase ? 'Facture d\'achat' : 'Facture de vente'}
              </p>
              <p className="text-2xl font-bold text-[#7c3aed] mt-1">{invoice.number}</p>
              <p className="text-sm text-[var(--text-muted)] mt-2">Emise le: {invoice.issue_date}</p>
              <p className="text-sm text-[var(--text-muted)]">Echeance: {invoice.due_date}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div className="p-4 bg-[var(--surface2)] rounded-lg border border-[var(--border)]">
              <h4 className="text-xs font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-2">
                {isPurchase ? 'Fournisseur' : 'Client'}
              </h4>
              <p className="font-semibold text-[var(--text-primary)]">
                {isPurchase ? invoice.supplier_name : `${invoice.client_firstname || ''} ${invoice.client_lastname || ''}`}
              </p>
              {isPurchase ? (
                <>
                  {invoice.supplier_email && <p className="text-sm text-[var(--text-muted)] mt-1">{invoice.supplier_email}</p>}
                  {invoice.supplier_phone && <p className="text-sm text-[var(--text-muted)]">{invoice.supplier_phone}</p>}
                  {invoice.supplier_tax_id && <p className="text-xs text-[var(--text-subtle)] mt-2">MF: {invoice.supplier_tax_id}</p>}
                </>
              ) : (
                <>
                  {invoice.client_company && <p className="text-sm text-[var(--text-secondary)]">{invoice.client_company}</p>}
                  {invoice.client_email && <p className="text-sm text-[var(--text-muted)] mt-1">{invoice.client_email}</p>}
                  {invoice.client_phone && <p className="text-sm text-[var(--text-muted)]">{invoice.client_phone}</p>}
                  {invoice.client_tax_id && <p className="text-xs text-[var(--text-subtle)] mt-2">MF: {invoice.client_tax_id}</p>}
                </>
              )}
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 text-right">
              <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">Montant total</h4>
              <p className="text-3xl font-bold text-[var(--text-primary)]">{Number(invoice.total).toFixed(2)} <span className="text-lg">TND</span></p>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold mt-3 ${INVOICE_STATUS[invoice.status]?.color}`}>
                {INVOICE_STATUS[invoice.status]?.label}
              </span>
            </div>
          </div>

          <table className="w-full mb-6">
            <thead>
              <tr className="bg-[var(--surface2)]">
                <th className="py-3 px-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Description</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Qte</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Prix unit.</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">TVA</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 0 ? 'bg-[var(--surface)]' : 'bg-[var(--surface2)]/50'}>
                  <td className="py-3 px-4">
                    <span className="font-medium text-[var(--text-primary)]">{item.description}</span>
                    {item.product_name && <span className="text-xs text-[var(--text-subtle)] ml-2">({item.product_name})</span>}
                  </td>
                  <td className="py-3 px-4 text-right text-[var(--text-secondary)]">{item.quantity}</td>
                  <td className="py-3 px-4 text-right text-[var(--text-secondary)]">{Number(item.unit_price).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-[var(--text-secondary)]">{item.tax_rate}%</td>
                  <td className="py-3 px-4 text-right font-semibold text-[var(--text-primary)]">{Number(item.total).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-between items-start">
            <div className="w-1/2 space-y-3">
              {invoice.notes && (
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Notes</h4>
                  <p className="text-sm text-amber-800">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div className="p-3 bg-[var(--surface2)] rounded-lg border border-[var(--border)]">
                  <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Conditions</h4>
                  <p className="text-sm text-[var(--text-secondary)]">{invoice.terms}</p>
                </div>
              )}
            </div>
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-sm py-2">
                <span className="text-[var(--text-muted)]">Sous-total</span>
                <span className="font-medium text-[var(--text-primary)]">{Number(invoice.subtotal).toFixed(2)} TND</span>
              </div>
              {Number(invoice.discount_total) > 0 && (
                <div className="flex justify-between text-sm py-2">
                  <span className="text-[var(--text-muted)]">Remise</span>
                  <span className="font-medium text-[#ef4444]">-{Number(invoice.discount_total).toFixed(2)} TND</span>
                </div>
              )}
              <div className="flex justify-between text-sm py-2">
                <span className="text-[var(--text-muted)]">TVA</span>
                <span className="font-medium text-[var(--text-primary)]">{Number(invoice.tax_total).toFixed(2)} TND</span>
              </div>
              <div className="flex justify-between py-3 border-t-2 border-[var(--border)]">
                <span className="font-bold text-[var(--text-primary)]">TOTAL TTC</span>
                <span className="text-xl font-bold text-[#7c3aed]">{Number(invoice.total).toFixed(2)} TND</span>
              </div>

              {paymentSummary && invoice.status !== 'draft' && (
                <>
                  <div className="flex justify-between text-sm py-2">
                    <span className="text-[var(--text-muted)]">Deja paye</span>
                    <span className="font-medium text-[#10b981]">{Number(paymentSummary.total_paid).toFixed(2)} TND</span>
                  </div>
                  {paymentSummary.remaining > 0 && (
                    <div className="flex justify-between text-sm py-2">
                      <span className="text-[var(--text-muted)]">Reste a payer</span>
                      <span className="font-bold text-orange-600">{Number(paymentSummary.remaining).toFixed(2)} TND</span>
                    </div>
                  )}
                  {paymentSummary.is_fully_paid && (
                    <div className="flex items-center gap-2 py-2">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold badge-success">
                        Payee integralement
                      </span>
                    </div>
                  )}
                  {paymentSummary.is_partially_paid && (
                    <div className="flex items-center gap-2 py-2">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold badge-warning">
                        Paiement partiel ({paymentSummary.payment_count})
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payments Section */}
      {invoice.status !== 'draft' && (
        <div className="bg-[var(--surface)] rounded-xl shadow border border-[var(--border)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-[var(--text-primary)]">Paiements</h3>
              {paymentSummary && paymentSummary.payment_count > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium badge-info">
                  {paymentSummary.payment_count}
                </span>
              )}
            </div>
            {canAddPayment && (
              <Link
                to={`/payments/new?invoice_id=${invoice.id}`}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Ajouter un paiement
              </Link>
            )}
          </div>

          <div className="p-6">
            {payments.length === 0 ? (
              <div className="text-center py-8 text-[var(--text-subtle)]">
                <p className="text-sm">Aucun paiement enregistre</p>
                {canAddPayment && (
                  <Link to={`/payments/new?invoice_id=${invoice.id}`} className="text-sm text-[#7c3aed] hover:underline mt-2 inline-block">
                    Ajouter le premier paiement
                  </Link>
                )}
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border)] text-left">
                    <th className="py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Date</th>
                    <th className="py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Methode</th>
                    <th className="py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Reference</th>
                    <th className="py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Enregistre par</th>
                    <th className="py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider text-right">Montant</th>
                    <th className="py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider text-center w-[60px]"></th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => {
                    const MethodIcon = METHOD_ICONS[p.payment_method] || Circle
                    return (
                      <tr key={p.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface2)] transition-colors">
                        <td className="py-3 text-sm text-[var(--text-primary)]">{p.payment_date}</td>
                        <td className="py-3">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentStyle(p.payment_method)}`}>
                            <MethodIcon className="w-3 h-3" />
                            {PAYMENT_METHODS[p.payment_method]?.label || p.payment_method}
                          </span>
                        </td>
                        <td className="py-3 text-sm text-[var(--text-muted)] font-mono">{p.reference || '-'}</td>
                        <td className="py-3 text-sm text-[var(--text-muted)]">
                          {p.created_by_firstname ? `${p.created_by_firstname} ${p.created_by_lastname || ''}` : '-'}
                        </td>
                        <td className="py-3 text-sm font-bold text-[var(--text-primary)] text-right">
                          {Number(p.amount).toFixed(2)} <span className="text-xs font-normal text-[var(--text-muted)]">TND</span>
                        </td>
                        <td className="py-3 text-center">
                          <button onClick={() => deletePayment(p.id)} className="p-1 text-red-400 hover:text-[#ef4444] hover:bg-red-50 rounded transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
