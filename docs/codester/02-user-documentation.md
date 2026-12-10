# FlowLedger – User Documentation

This guide explains how to use every part of FlowLedger. For installation, see `01-installation-guide.md`.

---

## 1. Roles

| Role | What they do |
|---|---|
| **Super Admin** | Owns the platform: manages companies, plans, coupons, orders, bank-transfer requests, email templates, languages, landing page, branding and payment gateways. |
| **Company** | A tenant (customer of your SaaS). Manages its own staff, roles, projects, tasks, clients, invoices, quotes and settings. |
| **Staff** | A user created by a company. Sees only what the company's role and permissions allow. |

Every record belongs to one company. A company can never see another company's data.

---

## 2. Permissions and Roles

Go to **User Management → Roles** to create roles and tick the permissions each role has. The key permission groups added by FlowLedger are:

| Group | Permissions |
|---|---|
| Projects | manage, manage-any, manage-own, view, create, edit, delete, archive |
| Tasks | manage, manage-any, manage-own, view, create, edit, delete, assign, complete, move |
| Task lists, Labels, Task comments | manage, view, create, edit, delete |
| Clients, Items, Taxes | manage, create, edit, delete |
| Invoices | manage, manage-any, manage-own, view, create, edit, delete, send, record payments, download, convert quotes |
| Quotes | manage, manage-any, manage-own, view, create, edit, delete, send, download |
| Recurring invoices | manage, create, edit, delete |
| Invoice settings | manage |

**manage-any** lets a user see every record of the company; **manage-own** limits the user to records they created.

---

## 3. Task Manager

### 3.1 Projects
- **Projects → Add Project**: name, description, colour, start and end date, owner.
- Each new project gets three board columns: **To Do**, **In Progress** and **Done**.
- Add or remove **members**. Only the owner, members, and users with *manage-any-projects* can open a project.
- **Archive** a finished project. Archived projects cannot receive new tasks or lists.
- Switch between **list** and **grid** view on the project index.

### 3.2 Kanban Board
- Open a project to see the board. Drag tasks between columns; the position is saved.
- Moving a task to a column marked *Done* stamps its completion time. Moving it back clears it.
- Add, rename, reorder and delete columns. A column that still contains tasks cannot be deleted; move or delete its tasks first.
- A list view of the same tasks is available next to the board.

### 3.3 Tasks
- Fields: title, description, priority (low, medium, high, urgent), status, due date, assignee, labels.
- The **assignee** must be a member of the project (or its owner).
- Use **Complete** to toggle completion, and **Assign** to change the assignee (needs the *assign-tasks* permission).
- Open a task to read comments and attach files. Attachments use the Media Library, so they count toward your storage limit.

### 3.4 Labels
- **Labels** are company-wide colour tags. A set of starter labels (Bug, Feature, Improvement, Urgent) is created for every new company.

---

## 4. Invoicing

### 4.1 Clients, Items and Taxes
- **Clients**: name, company, email, phone, address, tax number, optional currency, notes. A client that already has invoices cannot be deleted.
- **Items**: reusable products or services with a price, unit and default tax. An item used on an invoice cannot be deleted.
- **Taxes**: percentage taxes. One tax can be the default. A tax used on an invoice cannot be deleted.

### 4.2 Invoices
1. **Invoices → Create Invoice**, choose the client, issue date and due date. The due date must be on or after the issue date.
2. Add line items (description, quantity, price, tax). Add a discount if needed. The totals preview updates live and the server recalculates the final amounts.
3. Save as **Draft**.
4. **Send** emails the invoice to the client with the payment link (and the PDF when the PDF package is installed), or **Mark as sent** if you delivered it another way.

Invoice statuses: `draft → sent → partial → paid`, plus `overdue` and `cancelled`.

**Locking:** once an invoice is sent or paid, its items and totals can no longer be edited. You can only record payments or cancel it. Use **Duplicate** to start a corrected copy.

Numbers are generated automatically per company, using the prefix and next number from **Settings → Invoice Settings**.

### 4.3 Payments
- **Record Payment** adds a manual payment (cash, bank, manual) with the amount, date and reference.
- A payment cannot be larger than the balance. Partial payments are supported; the status moves to **partial** and then **paid**.
- A paid invoice rejects another payment.

### 4.4 The Share Link and Online Payment
- On a sent invoice, the page shows **one share link** with a copy button.
- The client opens that link and sees the invoice. If online payments are enabled, the **Pay Online** card with the **Pay with Card** (Stripe) and **Pay with PayPal** buttons appears on the same page. The client can pay the full balance or a part of it.
- Payment status is saved in the database, so a payment is not lost if the client closes the browser.
- Drafts have no public page.

To enable online payments: **Settings → Invoice Settings** → tick the payment methods and enter the company's Stripe and PayPal keys.

### 4.5 Quotes
- **Quotes** work like invoices with their own prefix and numbering.
- Statuses: `draft, sent, accepted, declined, expired`.
- The client can **Accept** or **Decline** from the share link. Open quotes past their validity date expire automatically.
- An accepted quote can be **converted to an invoice** once. The new invoice keeps a link to the quote.

### 4.6 Recurring Invoices
See `06-recurring-invoices-explained.md`.

### 4.7 PDF
**Download** produces a PDF when the optional dompdf package is installed. Without it, a printable page opens instead. Company branding (name, address, footer) comes from the company settings.

---

## 5. Company Settings

| Tab | Purpose |
|---|---|
| Brand Settings | Logo (light and dark), favicon, title, footer, theme colour, sidebar style, layout direction (LTR/RTL), dark mode. |
| System Settings | Default language, date and time format, registration and email verification. |
| Currency Settings | Currency, symbol, position, separators, decimals. |
| Invoice Settings | Prefixes, next numbers, default due days, default terms, default tax, payment methods, Stripe and PayPal keys. |
| Email Settings | SMTP configuration with a test button. |
| Email Notification Settings | Switch each automatic email on or off. |
| Storage Settings | Local, AWS S3 or Wasabi storage and upload rules. |
| SEO, Cookie, Cache | SEO tags, cookie consent, cache clearing. |

---

## 6. Email Templates

**Email Templates** lets the Super Admin edit every automatic email per language. New templates: **Invoice Sent**, **Payment Received** and **Payment Reminder**. Variables:

`{company_name}`, `{client_name}`, `{invoice_number}`, `{amount}`, `{due_date}`, `{payment_link}`

---

## 7. SaaS Administration (Super Admin)

### 7.1 Plans and Limits
Create monthly and yearly plans, a free plan and trials. Each plan sets:
- number of users
- storage limit
- **maximum projects**
- **maximum tasks**
- **maximum clients**
- **maximum invoices**

Use `-1` for unlimited. When a company reaches a limit, creating more of that item shows a message asking it to upgrade. Companies see their usage as progress bars on the dashboard.

### 7.2 Subscriptions and Payments
Companies subscribe from the Plans page and pay by **Stripe**, **PayPal** or **Bank Transfer** (manual). Bank transfers are reviewed and approved or rejected by the Super Admin. Coupons give a percentage or fixed discount. **Orders** keeps the history and receipts.

### 7.3 Languages
FlowLedger ships with 16 languages, including English, Arabic, Danish, German, Spanish, French, Hebrew, Italian, Japanese, Dutch, Polish, Portuguese, Portuguese (Brazil), Russian, Turkish and Chinese. Under **Languages** you can edit any translation, **create a new language**, and enable or disable languages. Arabic and Hebrew use right-to-left layout.

### 7.4 White Label
Replace the logo, favicon, application title, footer text, colours and layout with your own brand under **Brand Settings**, so customers see only your brand.

### 7.5 Landing Page
Edit the public SaaS landing page, pricing section, newsletter and contact form from **Landing Page Settings**.

---

## 8. Frequently Asked Questions

**Can staff see all invoices?** Only if their role has *manage-any-invoices*. With *manage-own-invoices* they see their own.

**Why can't I edit an invoice?** Sent and paid invoices are locked. Duplicate it, or cancel it and create a new one.

**Why can't I delete a client, tax or item?** It is already used on invoices. Archive or keep it instead.

**Why did my recurring invoice not run?** Check the cron job, that the schedule is *active*, that the next run date has passed, and that the plan's invoice limit is not reached.

---

## 9. About the Author and Support

Support is handled on the Codester item page. Please include your PHP version, the relevant lines of `storage/logs/laravel.log`, and clear steps to reproduce any problem.
