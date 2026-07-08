import { QUOTE_STATUS } from '../../utils/constants'

export default function QuotePrintable({ quote }) {
  if (!quote) return null

  const clientName = quote.client_firstname || quote.client_lastname
    ? `${quote.client_firstname || ''} ${quote.client_lastname || ''}`.trim()
    : quote.client_company || 'N/A'

  return (
    <div style={{ fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif", color: '#1f2937', padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px', paddingBottom: '20px', borderBottom: '3px solid #7c3aed' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c3aed', margin: 0 }}>SaaS Facturation Pro</h1>
          <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Devis</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>N° Devis</p>
          <p style={{ fontSize: '22px', fontWeight: 'bold', color: '#7c3aed', margin: 0 }}>{quote.quote_number}</p>
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>Emis le: {quote.issue_date}</p>
          {quote.valid_until && <p style={{ fontSize: '12px', color: '#6b7280' }}>Validite: {quote.valid_until}</p>}
        </div>
      </div>

      {/* Client */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb', width: '48%' }}>
          <h4 style={{ fontSize: '10px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Client</h4>
          <p style={{ fontSize: '14px', fontWeight: '600', margin: 0 }}>{clientName}</p>
          {quote.client_company && <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>{quote.client_company}</p>}
          {quote.client_email && <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>{quote.client_email}</p>}
          {quote.client_phone && <p style={{ fontSize: '12px', color: '#6b7280' }}>{quote.client_phone}</p>}
          {quote.client_tax_id && <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '8px' }}>MF: {quote.client_tax_id}</p>}
        </div>
        <div style={{ padding: '16px', backgroundColor: '#f5f3ff', borderRadius: '8px', border: '1px solid #ddd6fe', width: '48%', textAlign: 'right' }}>
          <h4 style={{ fontSize: '10px', fontWeight: 'bold', color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Montant total</h4>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>{Number(quote.total).toFixed(2)} <span style={{ fontSize: '16px' }}>TND</span></p>
        </div>
      </div>

      {/* Items Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f3f4f6' }}>
            <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</th>
            <th style={{ padding: '10px 16px', textAlign: 'right', fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Qte</th>
            <th style={{ padding: '10px 16px', textAlign: 'right', fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Prix unit.</th>
            <th style={{ padding: '10px 16px', textAlign: 'right', fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>TVA</th>
            <th style={{ padding: '10px 16px', textAlign: 'right', fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Remise</th>
            <th style={{ padding: '10px 16px', textAlign: 'right', fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {quote.items?.map((item, idx) => (
            <tr key={item.id || idx} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
              <td style={{ padding: '10px 16px' }}>
                <span style={{ fontSize: '13px', fontWeight: '500' }}>{item.description}</span>
                {item.product_name && <span style={{ fontSize: '11px', color: '#9ca3af', marginLeft: '8px' }}>({item.product_name})</span>}
              </td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontSize: '13px', color: '#4b5563' }}>{item.quantity}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontSize: '13px', color: '#4b5563' }}>{Number(item.unit_price).toFixed(2)}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontSize: '13px', color: '#4b5563' }}>{item.tax_rate}%</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontSize: '13px', color: '#4b5563' }}>{item.discount_percent > 0 ? `${item.discount_percent}%` : '-'}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontSize: '13px', fontWeight: '600' }}>{Number(item.total).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ width: '260px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '13px' }}>
            <span style={{ color: '#6b7280' }}>Sous-total</span>
            <span style={{ fontWeight: '500' }}>{Number(quote.subtotal).toFixed(2)} TND</span>
          </div>
          {Number(quote.discount_total) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '13px' }}>
              <span style={{ color: '#6b7280' }}>Remise</span>
              <span style={{ fontWeight: '500', color: '#dc2626' }}>-{Number(quote.discount_total).toFixed(2)} TND</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '13px' }}>
            <span style={{ color: '#6b7280' }}>TVA</span>
            <span style={{ fontWeight: '500' }}>{Number(quote.tax_total).toFixed(2)} TND</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '2px solid #1f2937', marginTop: '4px' }}>
            <span style={{ fontWeight: 'bold', fontSize: '14px' }}>TOTAL TTC</span>
            <span style={{ fontWeight: 'bold', fontSize: '18px', color: '#7c3aed' }}>{Number(quote.total).toFixed(2)} TND</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {(quote.notes || quote.terms) && (
        <div style={{ marginTop: '24px', display: 'flex', gap: '16px' }}>
          {quote.notes && (
            <div style={{ padding: '12px', backgroundColor: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a', flex: 1 }}>
              <h4 style={{ fontSize: '10px', fontWeight: 'bold', color: '#92400e', textTransform: 'uppercase', marginBottom: '4px' }}>Notes</h4>
              <p style={{ fontSize: '12px', color: '#78350f' }}>{quote.notes}</p>
            </div>
          )}
          {quote.terms && (
            <div style={{ padding: '12px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb', flex: 1 }}>
              <h4 style={{ fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase', marginBottom: '4px' }}>Conditions</h4>
              <p style={{ fontSize: '12px', color: '#4b5563' }}>{quote.terms}</p>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{ marginTop: '40px', paddingTop: '16px', borderTop: '1px solid #e5e7eb', textAlign: 'center', fontSize: '10px', color: '#9ca3af' }}>
        <p>Ce devis est valable jusqu'au {quote.valid_until || 'date non definie'}.</p>
        <p style={{ marginTop: '4px' }}>SaaS Facturation Pro - Generé le {new Date().toLocaleDateString('fr-FR')}</p>
      </div>
    </div>
  )
}
