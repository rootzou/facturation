export const INVOICE_TYPES = {
  sale: { label: 'Vente', color: 'badge-success' },
  purchase: { label: 'Achat', color: 'badge-warning' }
}

export const INVOICE_STATUS = {
  draft: { label: 'Brouillon', color: 'badge-gray' },
  pending: { label: 'En attente', color: 'badge-warning' },
  paid: { label: 'Payée', color: 'badge-success' },
  overdue: { label: 'En retard', color: 'badge-danger' },
  cancelled: { label: 'Annulée', color: 'badge-gray' },
  refunded: { label: 'Remboursée', color: 'badge-info' }
}

export const QUOTE_STATUS = {
  draft: { label: 'Brouillon', color: 'badge-gray' },
  sent: { label: 'Envoyé', color: 'badge-info' },
  accepted: { label: 'Accepté', color: 'badge-success' },
  rejected: { label: 'Refusé', color: 'badge-danger' },
  expired: { label: 'Expiré', color: 'badge-warning' }
}

export const DEAL_STAGES = [
  { value: 'lead', label: 'Prospect', color: 'bg-gray-100 text-gray-800' },
  { value: 'qualified', label: 'Qualifié', color: 'bg-blue-100 text-blue-800' },
  { value: 'proposal', label: 'Proposition', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'negotiation', label: 'Négociation', color: 'bg-orange-100 text-orange-800' },
  { value: 'won', label: 'Gagné', color: 'bg-green-100 text-green-800' },
  { value: 'lost', label: 'Perdu', color: 'bg-red-100 text-red-800' }
]

export const LEAVE_TYPES = [
  { value: 'annual', label: 'Congé annuel' },
  { value: 'sick', label: 'Congé maladie' },
  { value: 'maternity', label: 'Congé maternité' },
  { value: 'paternity', label: 'Congé paternité' },
  { value: 'unpaid', label: 'Congé sans solde' },
  { value: 'other', label: 'Autre' }
]

export const CONTRACT_TYPES = [
  { value: 'cdi', label: 'CDI' },
  { value: 'cdd', label: 'CDD' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'intern', label: 'Stage' }
]

export const MODULES_CONFIG = {
  invoices: { label: 'Facturation', icon: 'FileText', color: 'blue' },
  crm: { label: 'CRM', icon: 'Users', color: 'green' },
  hr: { label: 'RH', icon: 'UserCheck', color: 'purple' }
}

export const PAYMENT_METHODS = {
  cash: { label: 'Especes', icon: 'Banknote' },
  bank_transfer: { label: 'Virement', icon: 'Building2' },
  check: { label: 'Cheque', icon: 'FileCheck' },
  credit_card: { label: 'Carte', icon: 'CreditCard' },
  other: { label: 'Autre', icon: 'Circle' }
}
