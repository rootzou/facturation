import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/dashboard/Dashboard'
import FinancialReports from './pages/reports/FinancialReports'
import InvoicesList from './pages/invoices/InvoicesList'
import InvoiceForm from './pages/invoices/InvoiceForm'
import InvoiceDetail from './pages/invoices/InvoiceDetail'
import QuotesList from './pages/invoices/QuotesList'
import QuoteForm from './pages/invoices/QuoteForm'
import QuoteDetail from './pages/invoices/QuoteDetail'
import ClientsList from './pages/crm/ClientsList'
import ClientForm from './pages/crm/ClientForm'
import DealsList from './pages/crm/DealsList'
import ContactsList from './pages/crm/ContactsList'
import ContactForm from './pages/crm/ContactForm'
import ProductsList from './pages/invoices/ProductsList'
import EmployeesList from './pages/hr/EmployeesList'
import EmployeeForm from './pages/hr/EmployeeForm'
import DepartmentsList from './pages/hr/DepartmentsList'
import AttendancePage from './pages/hr/AttendancePage'
import LeavesPage from './pages/hr/LeavesPage'
import PayrollPage from './pages/hr/PayrollPage'
import PlansPage from './pages/plans/PlansPage'
import SubscriptionPaymentsHistory from './pages/plans/SubscriptionPaymentsHistory'
import SuperAdminPayments from './pages/admin/SuperAdminPayments'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminPlans from './pages/admin/AdminPlans'
import AdminCompanies from './pages/admin/AdminCompanies'
import AdminSettings from './pages/admin/AdminSettings'
import AdminNotifications from './pages/admin/AdminNotifications'
import AdminAuditLogs from './pages/admin/AdminAuditLogs'
import AdminTickets from './pages/admin/AdminTickets'
import AdminPlatformInvoices from './pages/admin/AdminPlatformInvoices'
import AdminCoupons from './pages/admin/AdminCoupons'
import AdminEmailTemplates from './pages/admin/AdminEmailTemplates'
import AdminFeatureFlags from './pages/admin/AdminFeatureFlags'
import AdminApiTokens from './pages/admin/AdminApiTokens'
import AdminMaintenance from './pages/admin/AdminMaintenance'
import AdminReports from './pages/admin/AdminReports'
import CompanySettings from './pages/companies/CompanySettings'
import SuppliersList from './pages/purchases/SuppliersList'
import SupplierForm from './pages/purchases/SupplierForm'
import PaymentsList from './pages/payments/PaymentsList'
import PaymentForm from './pages/payments/PaymentForm'
import ExpensesList from './pages/expenses/ExpensesList'
import ExpenseForm from './pages/expenses/ExpenseForm'
import ExpenseCategoriesList from './pages/expenses/ExpenseCategoriesList'
import StockDashboard from './pages/stock/StockDashboard'
import StockMovements from './pages/stock/StockMovements'
import StockAlerts from './pages/stock/StockAlerts'
import AgendaPage from './pages/agenda/AgendaPage'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>
  return user ? children : <Navigate to="/login" />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>
  return user ? <Navigate to="/" /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="reports" element={<FinancialReports />} />
        <Route path="invoices" element={<InvoicesList />} />
        <Route path="invoices/new" element={<InvoiceForm />} />
        <Route path="invoices/:id" element={<InvoiceDetail />} />
        <Route path="invoices/:id/edit" element={<InvoiceForm />} />
        <Route path="quotes" element={<QuotesList />} />
        <Route path="quotes/new" element={<QuoteForm />} />
        <Route path="quotes/:id" element={<QuoteDetail />} />
        <Route path="quotes/:id/edit" element={<QuoteForm />} />
        <Route path="products" element={<ProductsList />} />
        <Route path="suppliers" element={<SuppliersList />} />
        <Route path="suppliers/new" element={<SupplierForm />} />
        <Route path="suppliers/:id/edit" element={<SupplierForm />} />
        <Route path="payments" element={<PaymentsList />} />
        <Route path="payments/new" element={<PaymentForm />} />
        <Route path="payments/:id/edit" element={<PaymentForm />} />
        <Route path="expenses" element={<ExpensesList />} />
        <Route path="expenses/new" element={<ExpenseForm />} />
        <Route path="expenses/:id/edit" element={<ExpenseForm />} />
        <Route path="expense-categories" element={<ExpenseCategoriesList />} />
        <Route path="stock" element={<StockDashboard />} />
        <Route path="stock/movements" element={<StockMovements />} />
        <Route path="stock/alerts" element={<StockAlerts />} />
        <Route path="clients" element={<ClientsList />} />
        <Route path="clients/new" element={<ClientForm />} />
        <Route path="clients/:id/edit" element={<ClientForm />} />
        <Route path="deals" element={<DealsList />} />
        <Route path="contacts" element={<ContactsList />} />
        <Route path="contacts/new" element={<ContactForm />} />
        <Route path="contacts/:id/edit" element={<ContactForm />} />
        <Route path="employees" element={<EmployeesList />} />
        <Route path="employees/new" element={<EmployeeForm />} />
        <Route path="employees/:id/edit" element={<EmployeeForm />} />
        <Route path="departments" element={<DepartmentsList />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="leaves" element={<LeavesPage />} />
        <Route path="payroll" element={<PayrollPage />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="plans/history" element={<SubscriptionPaymentsHistory />} />
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/payments" element={<SuperAdminPayments />} />
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin/plans" element={<AdminPlans />} />
        <Route path="admin/companies" element={<AdminCompanies />} />
        <Route path="admin/settings" element={<AdminSettings />} />
        <Route path="admin/notifications" element={<AdminNotifications />} />
        <Route path="admin/audit-logs" element={<AdminAuditLogs />} />
        <Route path="admin/tickets" element={<AdminTickets />} />
        <Route path="admin/platform-invoices" element={<AdminPlatformInvoices />} />
        <Route path="admin/coupons" element={<AdminCoupons />} />
        <Route path="admin/email-templates" element={<AdminEmailTemplates />} />
        <Route path="admin/feature-flags" element={<AdminFeatureFlags />} />
        <Route path="admin/api-tokens" element={<AdminApiTokens />} />
        <Route path="admin/maintenance" element={<AdminMaintenance />} />
        <Route path="admin/reports" element={<AdminReports />} />
        <Route path="agenda" element={<AgendaPage />} />
        <Route path="settings" element={<CompanySettings />} />
      </Route>
    </Routes>
  )
}
