<?php
defined('BASEPATH') OR exit('No direct script access allowed');

$route['default_controller'] = 'api/Api';
$route['404_override'] = '';
$route['translate_uri_dashes'] = FALSE;

// API Routes
$route['api'] = 'api/Api/index';
$route['api/health'] = 'api/Api/health';
$route['api/auth/login'] = 'api/Auth/login';
$route['api/auth/register'] = 'api/Auth/register';
$route['api/auth/me'] = 'api/Auth/me';
$route['api/auth/logout'] = 'api/Auth/logout';

$route['api/plans'] = 'api/Plans/index';
$route['api/plans/(:num)'] = 'api/Plans/show/$1';

$route['api/companies'] = 'api/Companies/index';
$route['api/companies/(:num)'] = 'api/Companies/show/$1';
$route['api/companies/(:num)/edit'] = 'api/Companies/update/$1';
$route['api/companies/(:num)/modules'] = 'api/Companies/modules/$1';
$route['api/companies/(:num)/subscription'] = 'api/Companies/subscription/$1';

$route['api/dashboard'] = 'api/Dashboard/index';

$route['api/invoices'] = 'api/Invoices/index';
$route['api/invoices/create'] = 'api/Invoices/create';
$route['api/invoices/(:num)'] = 'api/Invoices/show/$1';
$route['api/invoices/(:num)/edit'] = 'api/Invoices/update/$1';
$route['api/invoices/update_status/(:num)'] = 'api/Invoices/update_status/$1';
$route['api/invoices/(:num)/delete'] = 'api/Invoices/delete/$1';

$route['api/clients'] = 'api/Clients/index';
$route['api/clients/create'] = 'api/Clients/create';
$route['api/clients/(:num)'] = 'api/Clients/show/$1';
$route['api/clients/(:num)/edit'] = 'api/Clients/update/$1';
$route['api/clients/(:num)/delete'] = 'api/Clients/delete/$1';

$route['api/products'] = 'api/Products/index';
$route['api/products/create'] = 'api/Products/create';
$route['api/products/(:num)'] = 'api/Products/show/$1';
$route['api/products/(:num)/edit'] = 'api/Products/update/$1';
$route['api/products/(:num)/delete'] = 'api/Products/delete/$1';

$route['api/deals'] = 'api/Deals/index';
$route['api/deals/create'] = 'api/Deals/create';
$route['api/deals/(:num)'] = 'api/Deals/show/$1';
$route['api/deals/(:num)/edit'] = 'api/Deals/update/$1';
$route['api/deals/(:num)/delete'] = 'api/Deals/delete/$1';

$route['api/agenda'] = 'api/Agenda/index';
$route['api/agenda/notifications'] = 'api/Agenda/notifications';
$route['api/agenda/create'] = 'api/Agenda/create';
$route['api/agenda/(:num)'] = 'api/Agenda/show/$1';
$route['api/agenda/(:num)/edit'] = 'api/Agenda/update/$1';
$route['api/agenda/(:num)/delete'] = 'api/Agenda/delete/$1';

$route['api/suppliers'] = 'api/Suppliers/index';
$route['api/suppliers/create'] = 'api/Suppliers/create';
$route['api/suppliers/(:num)'] = 'api/Suppliers/show/$1';
$route['api/suppliers/(:num)/edit'] = 'api/Suppliers/update/$1';
$route['api/suppliers/(:num)/delete'] = 'api/Suppliers/delete/$1';

$route['api/companies/change_plan/(:num)'] = 'api/Companies/change_plan/$1';

$route['api/attendance'] = 'api/Attendance/index';
$route['api/attendance/today'] = 'api/Attendance/today';
$route['api/attendance/check_in'] = 'api/Attendance/check_in';
$route['api/attendance/check_out'] = 'api/Attendance/check_out';
$route['api/attendance/summary'] = 'api/Attendance/summary';

$route['api/leaves'] = 'api/Leaves/index';
$route['api/leaves/pending'] = 'api/Leaves/pending';
$route['api/leaves/approve/(:num)'] = 'api/Leaves/approve/$1';
$route['api/leaves/reject/(:num)'] = 'api/Leaves/reject/$1';

$route['api/payroll'] = 'api/Payroll/index';
$route['api/payroll/calculate'] = 'api/Payroll/calculate';
$route['api/payroll/mark_paid/(:num)'] = 'api/Payroll/mark_paid/$1';

$route['api/employees'] = 'api/Employees/index';
$route['api/employees/create'] = 'api/Employees/create';
$route['api/employees/(:num)'] = 'api/Employees/show/$1';
$route['api/employees/(:num)/edit'] = 'api/Employees/update/$1';
$route['api/employees/(:num)/delete'] = 'api/Employees/delete/$1';

$route['api/departments'] = 'api/Departments/index';
$route['api/departments/create'] = 'api/Departments/create';
$route['api/departments/(:num)'] = 'api/Departments/show/$1';
$route['api/departments/(:num)/edit'] = 'api/Departments/update/$1';
$route['api/departments/(:num)/delete'] = 'api/Departments/delete/$1';

$route['api/payments'] = 'api/Payments/index';
$route['api/payments/create'] = 'api/Payments/create';
$route['api/payments/(:num)'] = 'api/Payments/show/$1';
$route['api/payments/(:num)/delete'] = 'api/Payments/delete/$1';
$route['api/payments/invoice/(:num)'] = 'api/Payments/invoice_payments/$1';
$route['api/payments/summary/(:num)'] = 'api/Payments/invoice_summary/$1';

$route['api/contacts'] = 'api/Contacts/index';
$route['api/contacts/create'] = 'api/Contacts/create';
$route['api/contacts/(:num)'] = 'api/Contacts/show/$1';
$route['api/contacts/(:num)/edit'] = 'api/Contacts/update/$1';
$route['api/contacts/(:num)/delete'] = 'api/Contacts/delete/$1';
$route['api/contacts/client/(:num)'] = 'api/Contacts/by_client/$1';

$route['api/quotes'] = 'api/Quotes/index';
$route['api/quotes/create'] = 'api/Quotes/create';
$route['api/quotes/(:num)'] = 'api/Quotes/show/$1';
$route['api/quotes/(:num)/edit'] = 'api/Quotes/update/$1';
$route['api/quotes/(:num)/delete'] = 'api/Quotes/delete/$1';
$route['api/quotes/update_status/(:num)'] = 'api/Quotes/update_status/$1';
$route['api/quotes/(:num)/convert'] = 'api/Quotes/convert_to_invoice/$1';

$route['api/expense-categories'] = 'api/ExpenseCategories/index';
$route['api/expense-categories/create'] = 'api/ExpenseCategories/create';
$route['api/expense-categories/(:num)/edit'] = 'api/ExpenseCategories/update/$1';
$route['api/expense-categories/(:num)/delete'] = 'api/ExpenseCategories/delete/$1';

$route['api/expenses'] = 'api/Expenses/index';
$route['api/expenses/create'] = 'api/Expenses/create';
$route['api/expenses/(:num)'] = 'api/Expenses/show/$1';
$route['api/expenses/(:num)/edit'] = 'api/Expenses/update/$1';
$route['api/expenses/(:num)/delete'] = 'api/Expenses/delete/$1';
$route['api/expenses/stats'] = 'api/Expenses/stats';

$route['api/stock/movements'] = 'api/Stock/movements';
$route['api/stock/movements/create'] = 'api/Stock/create_movement';
$route['api/stock/alerts'] = 'api/Stock/alerts';
$route['api/stock/alerts/create'] = 'api/Stock/create_alert';
$route['api/stock/alerts/(:num)/edit'] = 'api/Stock/update_alert/$1';
$route['api/stock/alerts/(:num)/delete'] = 'api/Stock/delete_alert/$1';
$route['api/stock/dashboard'] = 'api/Stock/dashboard';

$route['api/reports/revenue'] = 'api/Reports/revenue';
$route['api/reports/unpaid'] = 'api/Reports/unpaid';
$route['api/reports/top-clients'] = 'api/Reports/top_clients';
$route['api/reports/expenses'] = 'api/Reports/expenses_summary';
$route['api/reports/profit-loss'] = 'api/Reports/profit_loss';
$route['api/reports/export'] = 'api/Reports/export';

// Subscription Payments
$route['api/subscription-payments/initiate'] = 'api/SubscriptionPayment/initiate';
$route['api/subscription-payments/callback'] = 'api/SubscriptionPayment/callback';
$route['api/subscription-payments/return'] = 'api/SubscriptionPayment/return';
$route['api/subscription-payments/history'] = 'api/SubscriptionPayment/history';
$route['api/subscription-payments/bank-info'] = 'api/SubscriptionPayment/bank_info';
$route['api/subscription-payments/all'] = 'api/SubscriptionPayment/all';
$route['api/subscription-payments/(:num)/declare-transfer'] = 'api/SubscriptionPayment/declare_transfer/$1';
$route['api/subscription-payments/(:num)/confirm'] = 'api/SubscriptionPayment/confirm/$1';
$route['api/subscription-payments/(:num)/reject'] = 'api/SubscriptionPayment/reject/$1';

// Super Admin
$route['api/admin/dashboard'] = 'api/Admin/dashboard';
$route['api/admin/users'] = 'api/Admin/users';
$route['api/admin/users/create'] = 'api/Admin/create_user';
$route['api/admin/users/(:num)'] = 'api/Admin/update_user/$1';
$route['api/admin/users/(:num)/delete'] = 'api/Admin/delete_user/$1';
$route['api/admin/plans'] = 'api/Admin/all_plans';
$route['api/admin/plans/create'] = 'api/Admin/create_plan';
$route['api/admin/plans/(:num)'] = 'api/Admin/update_plan/$1';
$route['api/admin/plans/(:num)/delete'] = 'api/Admin/delete_plan/$1';
$route['api/admin/companies'] = 'api/Admin/all_companies';
$route['api/admin/companies/(:num)/toggle'] = 'api/Admin/toggle_company/$1';
$route['api/admin/companies/(:num)/delete'] = 'api/Admin/delete_company/$1';
$route['api/admin/settings'] = 'api/Admin/settings';
$route['api/admin/settings/update'] = 'api/Admin/update_settings';

// Admin - Audit Logs
$route['api/admin/audit-logs'] = 'api/Admin/audit_logs';

// Admin - Notifications
$route['api/admin/notifications'] = 'api/Admin/notifications';
$route['api/admin/notifications/create'] = 'api/Admin/create_notification';

// Admin - Support Tickets
$route['api/admin/tickets'] = 'api/Admin/tickets';
$route['api/admin/tickets/(:num)'] = 'api/Admin/ticket_detail/$1';
$route['api/admin/tickets/(:num)/update'] = 'api/Admin/update_ticket/$1';

// Admin - Platform Invoices
$route['api/admin/platform-invoices'] = 'api/Admin/platform_invoices';
$route['api/admin/platform-invoices/create'] = 'api/Admin/create_platform_invoice';
$route['api/admin/platform-invoices/(:num)'] = 'api/Admin/update_platform_invoice/$1';

// Admin - Coupons
$route['api/admin/coupons'] = 'api/Admin/coupons';
$route['api/admin/coupons/create'] = 'api/Admin/create_coupon';
$route['api/admin/coupons/(:num)'] = 'api/Admin/update_coupon/$1';

// Admin - Email Templates
$route['api/admin/email-templates'] = 'api/Admin/email_templates';
$route['api/admin/email-templates/(:num)'] = 'api/Admin/update_email_template/$1';

// Admin - Feature Flags
$route['api/admin/feature-flags'] = 'api/Admin/feature_flags';
$route['api/admin/feature-flags/create'] = 'api/Admin/create_feature_flag';
$route['api/admin/feature-flags/(:num)/toggle'] = 'api/Admin/toggle_feature_flag/$1';

// Admin - API Tokens
$route['api/admin/api-tokens'] = 'api/Admin/api_tokens';
$route['api/admin/api-tokens/create'] = 'api/Admin/create_api_token';
$route['api/admin/api-tokens/(:num)/revoke'] = 'api/Admin/revoke_api_token/$1';

// Admin - Maintenance
$route['api/admin/maintenance'] = 'api/Admin/maintenance_status';
$route['api/admin/maintenance/toggle'] = 'api/Admin/toggle_maintenance';

// Admin - Reports
$route['api/admin/reports'] = 'api/Admin/reports';
