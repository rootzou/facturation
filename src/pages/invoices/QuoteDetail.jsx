import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import QuotePrintable from '../../components/quotes/QuotePrintable'
import toast from 'react-hot-toast'
import { ArrowLeft, Edit, Printer, Send, MoreHorizontal, Trash2, ArrowRight, FileText, AlertTriangle } from 'lucide-react'
import { QUOTE_STATUS } from '../../utils/constants'

export default function QuoteDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showActions, setShowActions] = useState(false)
  const actionsRef = useRef(null)
  const printRef = useRef(null)

  useEffect(() => { loadQuote() }, [id])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setShowActions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const loadQuote = async () => {
    setError('')
    try {
      const res = await api.get(`/quotes/${id}`)
      setQuote(res.data)
    } catch (err) {
      const message = err?.message || 'Devis introuvable'
      setError(message)
      toast.error(message)
    } finally { setLoading(false) }
  }

  const updateStatus = async (status) => {
    try {
      await api.put(`/quotes/update_status/${id}`, { status })
      toast.success('Statut mis a jour')
      loadQuote()
      setShowActions(false)
    } catch (err) { toast.error(err?.message || 'Erreur') }
  }

  const convertToInvoice = async () => {
    if (!confirm('Convertir ce devis en facture ?')) return
    try {
      const res = await api.post(`/quotes/${id}/convert`)
      toast.success('Devis converti en facture')
      navigate(`/invoices/${res.data.id}`)
    } catch (err) {
      toast.error(err?.message || 'Erreur lors de la conversion')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Supprimer ce devis ?')) return
    try {
      await api.delete(`/quotes/${id}`)
      toast.success('Devis supprime')
      navigate('/quotes')
    } catch (err) {
      toast.error(err?.message || 'Erreur')
    }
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
        <title>Devis ${quote.quote_number}</title>
        <style>
          @page { size: A4; margin: 10mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @media print { body { margin: 0; } }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); window.close(); }, 300);
          };
        </script>
      </body>
      </html>
    `)
    printWindow.document.close()
  }

  if (loading) return <LoadingSpinner size="lg" />

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/quotes')} className="p-2 hover:bg-[var(--surface2)] rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
          <h1 className="text-xl font-bold">Devis</h1>
        </div>
        <div className="card">
          <div className="text-center py-12 text-[var(--text-muted)]">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
            <p className="font-medium text-[var(--text-secondary)]">{error}</p>
            <p className="text-sm mt-1">Impossible de charger le devis</p>
            <button onClick={loadQuote} className="btn-secondary mt-4 text-sm">
              Reessayer
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!quote) return null

  const canEdit = quote.status === 'draft'
  const canSend = quote.status === 'draft'
  const canConvert = quote.status === 'accepted'
  const canDelete = quote.status === 'draft'

  return (
    <div className="space-y-4">
      <div ref={printRef} style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <QuotePrintable quote={quote} />
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/quotes')} className="p-2 hover:bg-[var(--surface2)] rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">{quote.quote_number}</h1>
              <div className="flex gap-2 mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${QUOTE_STATUS[quote.status]?.color}`}>
                  {QUOTE_STATUS[quote.status]?.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canSend && (
            <button onClick={() => updateStatus('sent')}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm">
              <Send className="w-4 h-4" /> Envoyer
            </button>
          )}
          {canConvert && (
            <button onClick={convertToInvoice}
              className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm shadow-sm">
              <ArrowRight className="w-4 h-4" /> Convertir en facture
            </button>
          )}
          {canEdit && (
            <Link to={`/quotes/${id}/edit`}
              className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm">
              <Edit className="w-4 h-4" />
            </Link>
          )}
          <button onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm">
            <Printer className="w-4 h-4" />
          </button>

          <div className="relative" ref={actionsRef}>
            <button onClick={() => setShowActions(!showActions)}
              className="flex items-center gap-2 px-3 py-2.5 bg-[var(--surface2)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--hover-bg2)] transition-colors text-sm">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {showActions && (
              <div className="absolute right-0 mt-2 w-56 bg-[var(--surface)] rounded-xl shadow-lg border border-[var(--border)] py-1 z-50">
                {quote.status === 'sent' && (
                  <>
                    <button onClick={() => updateStatus('accepted')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-green-700 hover:bg-green-50 transition-colors">
                      <span className="w-5 h-5 rounded-full bg-[#10b981]/15 flex items-center justify-center text-xs">A</span>
                      Accepter
                    </button>
                    <button onClick={() => updateStatus('rejected')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 transition-colors">
                      <span className="w-5 h-5 rounded-full bg-[#ef4444]/15 flex items-center justify-center text-xs">R</span>
                      Refuser
                    </button>
                    <button onClick={() => updateStatus('expired')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-orange-700 hover:bg-orange-50 transition-colors">
                      <span className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center text-xs">E</span>
                      Expirer
                    </button>
                  </>
                )}
                {canDelete && (
                  <>
                    <div className="border-t border-[var(--border)] my-1" />
                    <button onClick={() => { handleDelete(); setShowActions(false) }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#ef4444] hover:bg-red-50 transition-colors">
                      <Trash2 className="w-4 h-4" /> Supprimer
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quote Preview */}
      <div className="bg-[var(--surface)] rounded-xl shadow border border-[var(--border)] overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between mb-6">
            <div>
              <h3 className="font-bold text-lg text-[var(--text-primary)]">SaaS Facturation Pro</h3>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-[var(--text-subtle)] uppercase tracking-wider">Devis</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{quote.quote_number}</p>
              <p className="text-sm text-[var(--text-muted)] mt-2">Emis le: {quote.issue_date}</p>
              {quote.valid_until && <p className="text-sm text-[var(--text-muted)]">Validite: {quote.valid_until}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div className="p-4 bg-[var(--surface2)] rounded-lg border border-[var(--border)]">
              <h4 className="text-xs font-bold text-[var(--text-subtle)] uppercase tracking-wider mb-2">Client</h4>
              <p className="font-semibold text-[var(--text-primary)]">
                {quote.client_firstname || quote.client_lastname
                  ? `${quote.client_firstname || ''} ${quote.client_lastname || ''}`.trim()
                  : quote.client_company || 'N/A'}
              </p>
              {quote.client_company && <p className="text-sm text-[var(--text-secondary)]">{quote.client_company}</p>}
              {quote.client_email && <p className="text-sm text-[var(--text-muted)] mt-1">{quote.client_email}</p>}
              {quote.client_phone && <p className="text-sm text-[var(--text-muted)]">{quote.client_phone}</p>}
              {quote.client_tax_id && <p className="text-xs text-[var(--text-subtle)] mt-2">MF: {quote.client_tax_id}</p>}
            </div>
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-100 text-right">
              <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">Montant total</h4>
              <p className="text-3xl font-bold text-[var(--text-primary)]">{Number(quote.total).toFixed(2)} <span className="text-lg">TND</span></p>
            </div>
          </div>

          <table className="w-full mb-6">
            <thead>
              <tr className="bg-[var(--surface2)]">
                <th className="py-3 px-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Description</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Qte</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Prix unit.</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">TVA</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Remise</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody>
              {quote.items?.map((item, idx) => (
                <tr key={item.id || idx} className={idx % 2 === 0 ? 'bg-[var(--surface)]' : 'bg-[var(--surface2)]/50'}>
                  <td className="py-3 px-4">
                    <span className="font-medium text-[var(--text-primary)]">{item.description}</span>
                    {item.product_name && <span className="text-xs text-[var(--text-subtle)] ml-2">({item.product_name})</span>}
                  </td>
                  <td className="py-3 px-4 text-right text-[var(--text-secondary)]">{item.quantity}</td>
                  <td className="py-3 px-4 text-right text-[var(--text-secondary)]">{Number(item.unit_price).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-[var(--text-secondary)]">{item.tax_rate}%</td>
                  <td className="py-3 px-4 text-right text-[var(--text-secondary)]">{item.discount_percent > 0 ? `${item.discount_percent}%` : '-'}</td>
                  <td className="py-3 px-4 text-right font-semibold text-[var(--text-primary)]">{Number(item.total).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-between items-start">
            <div className="w-1/2 space-y-3">
              {quote.notes && (
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Notes</h4>
                  <p className="text-sm text-amber-800">{quote.notes}</p>
                </div>
              )}
              {quote.terms && (
                <div className="p-3 bg-[var(--surface2)] rounded-lg border border-[var(--border)]">
                  <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Conditions</h4>
                  <p className="text-sm text-[var(--text-secondary)]">{quote.terms}</p>
                </div>
              )}
            </div>
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm py-2">
                <span className="text-[var(--text-muted)]">Sous-total</span>
                <span className="font-medium text-[var(--text-primary)]">{Number(quote.subtotal).toFixed(2)} TND</span>
              </div>
              {Number(quote.discount_total) > 0 && (
                <div className="flex justify-between text-sm py-2">
                  <span className="text-[var(--text-muted)]">Remise</span>
                  <span className="font-medium text-[#ef4444]">-{Number(quote.discount_total).toFixed(2)} TND</span>
                </div>
              )}
              <div className="flex justify-between text-sm py-2">
                <span className="text-[var(--text-muted)]">TVA</span>
                <span className="font-medium text-[var(--text-primary)]">{Number(quote.tax_total).toFixed(2)} TND</span>
              </div>
              <div className="flex justify-between py-3 border-t-2 border-[var(--border)]">
                <span className="font-bold text-[var(--text-primary)]">TOTAL TTC</span>
                <span className="text-xl font-bold text-purple-600">{Number(quote.total).toFixed(2)} TND</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
