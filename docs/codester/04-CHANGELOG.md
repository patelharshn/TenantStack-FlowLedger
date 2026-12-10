# FlowLedger – Changelog

All notable changes to this product are listed here. Format: newest version first.

---

## Version 1.0.0 – 06 December 2026

Initial release.

### Platform (SaaS base)
- Multi-tenant SaaS with Super Admin, Company and Staff roles
- Installation wizard and browser updater
- Plans (monthly, yearly, free, trial), coupons, orders and receipts
- Stripe, PayPal and manual bank transfer payments for plans
- Roles and permissions, staff management, login history, impersonation
- White label brand settings (logo, favicon, title, footer, colours, layout)
- 16 languages included, create-your-own-language tool, RTL support
- Email settings, email templates per language and notification switches
- Media Library with local, AWS S3 and Wasabi storage
- Landing page with pricing, newsletter and contact form
- Dark mode and theme colours

### Added – Task Manager
- Projects with members, colours, dates, owner and archive
- Kanban board with drag and drop, and a list view
- Task lists (columns) with a done flag and protected deletion
- Tasks with priority, status, due date, assignee, labels and completion time
- Labels with starter labels for each new company
- Task comments and file attachments through the Media Library
- Permissions: projects, tasks, task lists, labels and task comments, with manage-any and manage-own scopes

### Added – Invoicing
- Clients, items and taxes with in-use delete protection
- Invoices with line items, tax, discount and server-side totals
- Quotes with accept, decline, expiry and one-click conversion to an invoice
- Automatic per-company numbering without duplicates
- Locked sent and paid invoices
- Manual payments, partial payments and balance tracking
- One share link per invoice with online payment (Stripe and PayPal) on the same page
- Invoice and quote PDF (optional dompdf package) with printable fallback
- Email templates: Invoice Sent, Payment Received, Payment Reminder
- Recurring invoices (weekly, monthly, quarterly, yearly) with end date and auto send
- Daily commands: `invoices:generate-recurring` and `invoices:mark-overdue`
- Invoice Settings tab: prefixes, next numbers, due days, terms, default tax, payment methods and gateway keys
- Permissions: clients, items, taxes, invoices, quotes, recurring invoices and invoice settings

### Added – Plan Limits
- New plan limits: maximum projects, tasks, clients and invoices (-1 = unlimited)
- Limit checks on every create action and on recurring invoice generation
- Usage progress bars on the company dashboard
- Limits shown on plan cards, the subscribe page and the landing page

### Changed
- The user limit of a plan is now enforced when a company adds staff
- The storage limit of a plan is now enforced when files are uploaded

### Upgrade notes
- After uploading new files run the Updater (or `php artisan migrate --force` and `php artisan db:seed --force`) to add the new tables, permissions and settings
- Add the scheduler cron job described in the installation guide
