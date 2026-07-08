import { INVOICE_STATUS, INVOICE_TYPES } from '../../utils/constants'

const STATUS_STYLES = {
  draft: { bg: '#f3f4f6', text: '#374151', border: '#d1d5db' },
  pending: { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
  paid: { bg: '#d1fae5', text: '#065f46', border: '#6ee7b7' },
  overdue: { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' },
  cancelled: { bg: '#f3f4f6', text: '#6b7280', border: '#d1d5db' },
  refunded: { bg: '#dbeafe', text: '#1e40af', border: '#93c5fd' },
}

export default function InvoicePrintable({ invoice }) {
  if (!invoice) return null

  const isPurchase = invoice.type === 'purchase'
  const statusStyle = STATUS_STYLES[invoice.status] || STATUS_STYLES.draft
  const now = new Date()
  const printDate = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const printTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  const formatAmount = (val) => {
    const num = Number(val || 0)
    return num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div style={styles.page}>
      {/* Header Band */}
      <div style={styles.headerBand}>
        <div style={styles.headerLeft}>
          <div style={styles.logoCircle}>SP</div>
          <div>
            <div style={styles.companyName}>SaaS Facturation Pro</div>
            <div style={styles.companySub}>{invoice.company_name || 'Mon Entreprise'}</div>
          </div>
        </div>
        <div style={styles.headerRight}>
          <div style={styles.invoiceTypeLabel}>
            {isPurchase ? 'FACTURE D\'ACHAT' : 'FACTURE DE VENTE'}
          </div>
          <div style={styles.invoiceNumber}>{invoice.number}</div>
        </div>
      </div>

      {/* Status Badge */}
      <div style={styles.statusRow}>
        <div style={{ ...styles.statusBadge, backgroundColor: statusStyle.bg, color: statusStyle.text, borderColor: statusStyle.border }}>
          {INVOICE_STATUS[invoice.status]?.label || invoice.status}
        </div>
        <div style={styles.metaPrint}>
          Imprime le {printDate} a {printTime}
        </div>
      </div>

      {/* Two Column: Dates + Client/Supplier */}
      <div style={styles.twoCol}>
        <div style={styles.col}>
          <div style={styles.infoBlock}>
            <div style={styles.infoLabel}>EMETTEUR</div>
            <div style={styles.infoValue}>{invoice.company_name || 'SaaS Pro'}</div>
          </div>
        </div>
        <div style={styles.col}>
          <div style={styles.infoBlock}>
            <div style={styles.infoLabel}>{isPurchase ? 'FOURNISSEUR' : 'CLIENT'}</div>
            <div style={styles.infoValue}>
              {isPurchase ? invoice.supplier_name : `${invoice.client_firstname || ''} ${invoice.client_lastname || ''}`}
            </div>
            {isPurchase ? (
              <>
                {invoice.supplier_email && <div style={styles.infoDetail}>{invoice.supplier_email}</div>}
                {invoice.supplier_phone && <div style={styles.infoDetail}>{invoice.supplier_phone}</div>}
                {invoice.supplier_address && <div style={styles.infoDetail}>{invoice.supplier_address}</div>}
                {invoice.supplier_tax_id && <div style={styles.infoDetail}>Matricule: {invoice.supplier_tax_id}</div>}
              </>
            ) : (
              <>
                {invoice.client_company && <div style={styles.infoDetail}>{invoice.client_company}</div>}
                {invoice.client_email && <div style={styles.infoDetail}>{invoice.client_email}</div>}
                {invoice.client_phone && <div style={styles.infoDetail}>{invoice.client_phone}</div>}
                {invoice.client_address && <div style={styles.infoDetail}>{invoice.client_address}</div>}
                {invoice.client_tax_id && <div style={styles.infoDetail}>Matricule: {invoice.client_tax_id}</div>}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Dates Bar */}
      <div style={styles.datesBar}>
        <div style={styles.dateItem}>
          <div style={styles.dateLabel}>DATE D'EMISSION</div>
          <div style={styles.dateValue}>{invoice.issue_date || '-'}</div>
        </div>
        <div style={styles.dateDivider} />
        <div style={styles.dateItem}>
          <div style={styles.dateLabel}>DATE D'ECHEANCE</div>
          <div style={styles.dateValue}>{invoice.due_date || '-'}</div>
        </div>
        <div style={styles.dateDivider} />
        <div style={styles.dateItem}>
          <div style={styles.dateLabel}>DEVISE</div>
          <div style={styles.dateValue}>{invoice.currency || 'TND'}</div>
        </div>
      </div>

      {/* Items Table */}
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{ ...styles.th, ...styles.thLeft }}>DESCRIPTION</th>
              <th style={{ ...styles.th, ...styles.thRight }}>QTE</th>
              <th style={{ ...styles.th, ...styles.thRight }}>PRIX UNIT.</th>
              <th style={{ ...styles.th, ...styles.thRight }}>TVA</th>
              <th style={{ ...styles.th, ...styles.thRight, ...styles.thLast }}>TOTAL HT</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items?.map((item, idx) => (
              <tr key={item.id || idx} style={idx % 2 === 0 ? styles.trEven : styles.trOdd}>
                <td style={{ ...styles.td, ...styles.tdLeft }}>
                  <div style={styles.itemDesc}>{item.description}</div>
                  {item.product_name && <div style={styles.itemRef}>Ref: {item.product_name}</div>}
                </td>
                <td style={{ ...styles.td, ...styles.tdRight }}>{item.quantity}</td>
                <td style={{ ...styles.td, ...styles.tdRight }}>{formatAmount(item.unit_price)}</td>
                <td style={{ ...styles.td, ...styles.tdRight }}>{Number(item.tax_rate).toFixed(1)}%</td>
                <td style={{ ...styles.td, ...styles.tdRight, ...styles.tdBold }}>{formatAmount(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div style={styles.totalsRow}>
        <div style={styles.totalsLeft}>
          {invoice.notes && (
            <div style={styles.notesBox}>
              <div style={styles.notesLabel}>NOTES</div>
              <div style={styles.notesText}>{invoice.notes}</div>
            </div>
          )}
          {invoice.terms && (
            <div style={styles.notesBox}>
              <div style={styles.notesLabel}>CONDITIONS</div>
              <div style={styles.notesText}>{invoice.terms}</div>
            </div>
          )}
        </div>
        <div style={styles.totalsRight}>
          <div style={styles.totalLine}>
            <span style={styles.totalLabel}>Sous-total</span>
            <span style={styles.totalValue}>{formatAmount(invoice.subtotal)} TND</span>
          </div>
          {Number(invoice.discount_total) > 0 && (
            <div style={styles.totalLine}>
              <span style={styles.totalLabel}>Remise</span>
              <span style={{ ...styles.totalValue, color: '#dc2626' }}>-{formatAmount(invoice.discount_total)} TND</span>
            </div>
          )}
          <div style={styles.totalLine}>
            <span style={styles.totalLabel}>TVA</span>
            <span style={styles.totalValue}>{formatAmount(invoice.tax_total)} TND</span>
          </div>
          <div style={styles.totalLineFinal}>
            <span style={styles.totalLabelFinal}>TOTAL TTC</span>
            <span style={styles.totalValueFinal}>{formatAmount(invoice.total)} TND</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.footerLine} />
        <div style={styles.footerContent}>
          <div style={styles.footerLeft}>
            <div style={styles.footerLabel}>SaaS Facturation Pro</div>
            <div style={styles.footerDetail}>www.saaspro.tn</div>
          </div>
          <div style={styles.footerCenter}>
            <div style={styles.footerLabel}>Contact</div>
            <div style={styles.footerDetail}>contact@saaspro.tn</div>
            <div style={styles.footerDetail}>+216 XX XXX XXX</div>
          </div>
          <div style={styles.footerRight}>
            <div style={styles.footerLabel}>Matricule Fiscal</div>
            <div style={styles.footerDetail}>12345678/M/A/000</div>
          </div>
        </div>
        <div style={styles.footerBottom}>
          Merci de votre confiance - Document genere automatiquement
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    color: '#1f2937',
    lineHeight: 1.5,
    width: '210mm',
    minHeight: '297mm',
    margin: '0 auto',
    padding: '15mm',
    background: '#ffffff',
    fontSize: '10pt',
  },
  // Header
  headerBand: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '3px solid #2563eb',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  logoCircle: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '16px',
    letterSpacing: '-0.5px',
  },
  companyName: {
    fontSize: '16pt',
    fontWeight: '700',
    color: '#111827',
    letterSpacing: '-0.3px',
  },
  companySub: {
    fontSize: '9pt',
    color: '#6b7280',
    marginTop: '1px',
  },
  headerRight: {
    textAlign: 'right',
  },
  invoiceTypeLabel: {
    fontSize: '9pt',
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  invoiceNumber: {
    fontSize: '18pt',
    fontWeight: '800',
    color: '#2563eb',
    marginTop: '2px',
  },
  // Status
  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '4px 14px',
    borderRadius: '20px',
    fontSize: '9pt',
    fontWeight: '600',
    border: '1.5px solid',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  metaPrint: {
    fontSize: '8pt',
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  // Two columns
  twoCol: {
    display: 'flex',
    gap: '24px',
    marginBottom: '20px',
  },
  col: {
    flex: 1,
  },
  infoBlock: {
    padding: '14px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    background: '#f9fafb',
  },
  infoLabel: {
    fontSize: '8pt',
    fontWeight: '700',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '8px',
    paddingBottom: '6px',
    borderBottom: '2px solid #e5e7eb',
  },
  infoValue: {
    fontSize: '11pt',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '4px',
  },
  infoDetail: {
    fontSize: '9pt',
    color: '#4b5563',
    marginTop: '2px',
  },
  // Dates bar
  datesBar: {
    display: 'flex',
    alignItems: 'center',
    background: '#f0f9ff',
    border: '1px solid #bfdbfe',
    borderRadius: '8px',
    padding: '12px 16px',
    marginBottom: '24px',
  },
  dateItem: {
    flex: 1,
    textAlign: 'center',
  },
  dateDivider: {
    width: '1px',
    height: '32px',
    background: '#93c5fd',
    margin: '0 12px',
  },
  dateLabel: {
    fontSize: '7pt',
    fontWeight: '700',
    color: '#2563eb',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  dateValue: {
    fontSize: '10pt',
    fontWeight: '600',
    color: '#1e3a5f',
    marginTop: '2px',
  },
  // Table
  tableWrapper: {
    marginBottom: '24px',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '9pt',
  },
  th: {
    padding: '10px 12px',
    fontSize: '8pt',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    color: '#ffffff',
    background: '#1e3a5f',
  },
  thLeft: {
    textAlign: 'left',
  },
  thRight: {
    textAlign: 'right',
  },
  thLast: {
    borderRight: 'none',
  },
  trEven: {
    background: '#ffffff',
  },
  trOdd: {
    background: '#f9fafb',
  },
  td: {
    padding: '10px 12px',
    borderBottom: '1px solid #f3f4f6',
  },
  tdLeft: {
    textAlign: 'left',
  },
  tdRight: {
    textAlign: 'right',
  },
  tdBold: {
    fontWeight: '600',
    color: '#111827',
  },
  itemDesc: {
    fontWeight: '500',
    color: '#1f2937',
  },
  itemRef: {
    fontSize: '8pt',
    color: '#9ca3af',
    marginTop: '2px',
  },
  // Totals
  totalsRow: {
    display: 'flex',
    gap: '24px',
    marginBottom: '24px',
  },
  totalsLeft: {
    flex: 1,
  },
  totalsRight: {
    width: '260px',
    padding: '14px',
    background: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
  },
  totalLine: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '6px 0',
    fontSize: '9pt',
    borderBottom: '1px solid #f3f4f6',
  },
  totalLabel: {
    color: '#6b7280',
  },
  totalValue: {
    fontWeight: '500',
    color: '#1f2937',
  },
  totalLineFinal: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px 0 0',
    marginTop: '4px',
    borderTop: '2px solid #1e3a5f',
  },
  totalLabelFinal: {
    fontSize: '11pt',
    fontWeight: '700',
    color: '#1e3a5f',
  },
  totalValueFinal: {
    fontSize: '14pt',
    fontWeight: '800',
    color: '#2563eb',
  },
  // Notes
  notesBox: {
    padding: '12px',
    background: '#fffbeb',
    border: '1px solid #fde68a',
    borderRadius: '6px',
    marginBottom: '8px',
  },
  notesLabel: {
    fontSize: '8pt',
    fontWeight: '700',
    color: '#92400e',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px',
  },
  notesText: {
    fontSize: '9pt',
    color: '#78350f',
    lineHeight: '1.4',
  },
  // Footer
  footer: {
    marginTop: '32px',
    paddingTop: '16px',
  },
  footerLine: {
    height: '2px',
    background: 'linear-gradient(90deg, #2563eb, #93c5fd)',
    marginBottom: '16px',
  },
  footerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },
  footerLeft: {
    flex: 1,
  },
  footerCenter: {
    flex: 1,
    textAlign: 'center',
  },
  footerRight: {
    flex: 1,
    textAlign: 'right',
  },
  footerLabel: {
    fontSize: '8pt',
    fontWeight: '700',
    color: '#374151',
    marginBottom: '4px',
  },
  footerDetail: {
    fontSize: '8pt',
    color: '#6b7280',
    marginTop: '1px',
  },
  footerBottom: {
    textAlign: 'center',
    fontSize: '7pt',
    color: '#9ca3af',
    paddingTop: '12px',
    borderTop: '1px solid #e5e7eb',
    fontStyle: 'italic',
  },
}
