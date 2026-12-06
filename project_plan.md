# FlowLedger: Task Manager + Invoicing added to the Tenant Stack base

## Context
Tenant Stack is the SaaS base for the product line. The first two products are a team task manager (TaskFlow) and quotes/invoicing (InvoiceDesk). They will ship together as one product named **FlowLedger** ("flow" for tasks, "ledger" for money). They are built in core (`app/`, `resources/js/pages`), the same way Users and Coupons are.

Why core, not add-on packages: the base documents a packages system, but it is not wired in. There is no `packages/` directory, `Module_is_active()` returns false, and the `PlanModuleCheck` middleware does not exist. Building the plumbing is a separate project. Modules can be moved into packages later.

Every module follows the existing conventions exactly, based on Users and Coupons plus the `make:crudly` stubs:
- Permission wrapper in each controller method: `if(Auth::user()->can('verb-x')){…}else{… 'Permission denied'}`.
- Tenant scope with `created_by = creatorId()` and `creator_id = Auth::id()`. `manage-any-x` and `manage-own-x` decide visibility.
- Ownership check on every route-bound model (Coupons lacks it; Users has it).
- FormRequests with a `messages()` method that uses `__()`.
- Inertia pages with modal create/edit, `DataTable`, `SearchInput`, `FilterButton`, `Pagination`, `ConfirmationDialog`, `useFlashMessages`, `useDeleteHandler`.
- Migrations are anonymous classes guarded by `Schema::hasTable`/`hasColumn`, named `2026_12_06_00000N_*`.

## Modules

### A. Tasks (permission module `tasks`, `add_on` = general)
Tables:
- `projects`: name, description, color, status (active/archived), start/end date, owner.
- `project_members`: pivot, `project_id` + `user_id`.
- `task_lists`: project, name, position. These are the kanban columns.
- `tasks`: project, list, title, description, priority (low/med/high/urgent), status, due_date, position, assignee, completed_at.
- `labels`: name, color (company scoped). `label_task`: pivot.
- `task_comments`.
- `task_attachments`: via the existing Media Library, so it counts against storage.
- Every table has `creator_id` and `created_by`.

Backend:
- Controllers: `ProjectController` (resource + archive + members), `TaskListController` (store/update/destroy/reorder), `TaskController` (resource + move, reorder, toggle-complete, assign), `LabelController`, `TaskCommentController`.
- FormRequests for each store/update.
- Routes registered inside the existing `['auth','verified','account.enabled','plan.active']` group.

Frontend (`resources/js/pages/`):
- `projects/` (index, show) holds the kanban board, a list view, and a list/kanban toggle via `ListGridToggle`.
- Reuse the existing `components/kanban-board.tsx` (`@hello-pangea/dnd`, `onMove`).
- Task modal uses `DatePicker`, a multi-select for labels, and `Select` for assignee.
- `labels/index` page.
- Task, project and label filters follow the coupons filter pattern.

Permissions, each with `manage`, `view`, `create`, `edit`, `delete`:
- `projects`: also `manage-any/own-projects` and `archive-projects`.
- `tasks`: also `manage-any/own-tasks`, `assign-tasks`, `complete-tasks`, `move-tasks`.
- `task-lists`.
- `labels`.
- `task-comments`.

Condition checks:
- Assignee must be a member of the project.
- Only members, the owner, or `manage-any-projects` can see a project.
- Moving a task to Done stamps `completed_at`.
- A list with tasks cannot be deleted. The user must move or delete its tasks first.

### B. Invoicing (permission module `invoices`)
Tables:
- `clients`: name, company, email, phone, address, tax_no, currency override (nullable), notes.
- `items`: name, description, unit price, `tax_id`, unit.
- `taxes`: name, rate, type (percent), is_default.
- `invoices`: number, type (`invoice`/`quote`), `client_id`, issue_date, due_date, status, subtotal, discount, tax_total, total, paid_total, notes, terms, `payment_token` (uuid, unique), `recurring_id` nullable, `converted_from` nullable.
- `invoice_items`: description, qty, price, `tax_id`, tax_rate snapshot, line_total.
- `invoice_payments`: method (cash/bank/stripe/paypal/manual), amount, paid_at, reference, transaction_id.
- `recurring_invoices`: client, template data (JSON), frequency (weekly/monthly/quarterly/yearly), next_run_date, end_date, `auto_send`, status.

Statuses:
- Invoice: draft, sent, partial, paid, overdue, cancelled.
- Quote: draft, sent, accepted, declined, expired. An accepted quote can be converted to an invoice.

Backend:
- `ClientController`, `ItemController`, `TaxController`.
- `InvoiceController` (resource plus `send`, `duplicate`, `download` PDF, `convert`, `record-payment`, `mark-sent`, `cancel`).
- `RecurringInvoiceController`.
- Totals are computed server-side in one service, `app/Services/InvoiceCalculator.php`. The frontend only previews.
- PDF via `barryvdh/laravel-dompdf` (new composer dependency) with Blade view `resources/views/invoices/pdf.blade.php`, branded from company settings.
- Email: new templates `Invoice Sent`, `Payment Received` and `Payment Reminder` seeded in `EmailTemplatesSeeder`. They use `{company_name}`, `{client_name}`, `{invoice_number}`, `{amount}`, `{due_date}`, `{payment_link}`. A new `InvoiceMail` Mailable with the PDF attached, using `SetConfigEmail`. Notification toggles are added to `NotificationsTableSeeder`.
- Payment link: public token routes outside the auth group (`/pay/{token}`, `/pay/{token}/stripe`, `/pay/{token}/paypal`, `/pay/{token}/status`, and `/invoice/{token}` for a read-only view). They reuse `StripeService` and `PaypalPaymentService` with the company's keys. Invoice metadata is stored in the DB, not in the session. A paid invoice rejects a second payment, and partial payments are supported.
- Recurring: an artisan command `invoices:generate-recurring`, scheduled daily in `routes/console.php`. It creates a draft or sent invoice from the template, advances `next_run_date`, and stops at `end_date`. It checks the invoice limit for each tenant and skips (with a log entry) if the limit is reached. A second command `invoices:mark-overdue` runs daily and can send reminders.
- Company settings tab (via `company-setting.ts` and `settings-components.ts`): invoice and quote prefix, next number, default terms, default due days, default tax, footer, payment methods enabled, plus Stripe/PayPal keys per company.

Frontend (`pages/`):
- `clients/`, `items/`, `taxes/` (modal CRUD like coupons).
- `invoices/` (index, create/edit full page with the `repeater.tsx` line-item editor and a live totals panel, show/details with payments, PDF download and share link, record-payment modal).
- `quotes/` (same components, `type=quote`).
- `recurring-invoices/`.
- A public `pay/show.tsx` page using a guest layout.
- Money formatting uses the existing `formatCurrency` helper. Add a PHP `formatCompanyCurrency()` in `Helper.php` for the PDF, reading the same settings.

Permissions:
- `clients`, `items`, `taxes`: `manage`, `create`, `edit`, `delete`.
- `invoices`: `manage-any/own-invoices`, `view`, `create`, `edit`, `delete`, `send-invoices`, `record-payments`, `download-invoices`, `convert-quotes`.
- `quotes`: same pattern.
- `recurring-invoices`: `manage`, `create`, `edit`, `delete`.
- `manage-invoice-settings`.

Condition checks:
- Sent and paid invoices are locked: no editing of items or totals, only cancel or record payment.
- A client with invoices cannot be deleted (archive instead).
- A tax or item in use cannot be deleted.
- A payment cannot exceed the balance.
- Invoice numbers are generated per tenant, inside a transaction with a unique index on (`created_by`, `number`).
- The due date must be on or after the issue date.

### C. SaaS limits (plan integration)
New columns on `plans` (default -1 = unlimited, 0 where it means zero):
- `max_projects`
- `max_tasks`
- `max_clients`
- `max_invoices`: monthly or total (see the question for confirmation)
- Plus the existing `number_of_users` and `storage_limit`.

Enforcement:
- New `Helper.php` function `canCreateResource($table, $limitField)`. It copies the `canCreateUser()` return shape, counts by `created_by`, treats -1 as unlimited, and reads the limit from the company's active plan.
- Called in every `store` method (and in recurring generation).
- At the same time, wire the currently cosmetic user and storage limits: call `canCreateUser()` in `UserController::store`, and make `MediaController::checkStorageLimit` real.
- This is called out as a behaviour change, so it goes in the confirmation list.

Plan UI:
- Extend `StorePlanRequest`/`UpdatePlanRequest`, `Plan::$fillable`, and `PlanController` store/update/edit.
- Add inputs to the "Limits" card in `plans/form.tsx`.
- Update the `Plan` interfaces in `plans/{index,edit,subscribe}.tsx`, `plan-card.tsx` (feature list), and the landing pricing (`welcome.tsx`, `HomeController::landing`).
- Update `assignPlan` to carry the new limits.
- Add a usage panel to the company dashboard: projects, tasks, clients, invoices as progress bars (extend `HomeController::regularDashboard` and `pages/dashboard.tsx`).
- Show an upgrade message in the toast when a limit is hit.

### D. Wiring
- Permission seeder `FlowLedgerPermissionSeeder` using `firstOrCreate`. Chain it in `DatabaseSeeder` and run it in the updater, so existing installs get the permissions. Give the full set to `company`. Add the staff subset in `User::MakeRole`. A data migration or seeder grants the new permissions to existing companies' staff roles.
- `User::CompanySetting`: new default keys (prefixes, next numbers, default due days). Defaults also go into `DefultSetting`.
- Default data for a new company: a default tax and starter task labels, created in `User::CompanySetting`.
- Menus in `company-menu.ts`: Projects, Tasks board, Clients, Invoices (Invoices, Quotes, Recurring, Items, Taxes) at order 20–60. Superadmin menu is unchanged.
- Add `projects.*`, `invoices.*` and the others to `EnsureActivePlan` only if they should work without a plan (they should not, so they are left out).
- Translations: run `php extract-translations.php` for the new keys, plus validation messages.
- Frontend pages use logical Tailwind properties and theme tokens (RTL and dark mode safe), and the reusable components listed above. No page-local button, table or modal styles.

## Build order
1. Plan limit columns and helper, plus the user and storage enforcement fix.
2. Permissions seeder, `MakeRole`, menus.
3. Clients/items/taxes, then invoices (calculator, CRUD, PDF, send), then payments and public links, then quotes, then recurring and commands.
4. Projects, lists, tasks, kanban, labels, comments and attachments.
5. Dashboard usage panel, landing and plan pages, translations.
6. Tests and verification.

## Critical files
- Existing, to extend: `app/Helpers/Helper.php`, `app/Models/User.php` (`MakeRole`, `CompanySetting`), `app/Http/Controllers/{PlanController,UserController,MediaController,HomeController}.php`, `app/Http/Requests/{Store,Update}PlanRequest.php`, `database/seeders/{DatabaseSeeder,EmailTemplatesSeeder,NotificationsTableSeeder,DefultSetting}.php`, `routes/{web,console}.php`, `resources/js/utils/menus/{company-menu,company-setting}.ts`, `resources/js/pages/plans/*`, `resources/js/pages/dashboard.tsx`.
- Reused as-is: `components/kanban-board.tsx`, `components/ui/{repeater,data-table,search-input,confirmation-dialog,date-picker}.tsx`, `app/Services/{StripeService,PaypalPaymentService}.php`, `EmailTemplate::sendEmailTemplate`, `useDeleteHandler`.
- Reference implementations: `CouponController` and `pages/coupons/*` (UI and modal flow), `UserController` (tenant scoping and ownership checks), `stubs/crudly/templates/*`.

## Verification
- `php artisan migrate:fresh --seed` then `npx tsc --noEmit` and `npm run build`.
- PHPUnit feature tests (new `tests/Feature/FlowLedger/*`) that seed permissions and cover: tenant isolation (company A cannot read or edit company B's rows), permission denial for each action, limit enforcement for each limited resource, invoice calculator totals (tax, discount, rounding), locked invoice edits, partial payments, quote to invoice conversion, and recurring generation.
- Manual run in the browser as a company user and as staff with a limited role: create a project, move tasks on the kanban, create and send an invoice (check the PDF and email), pay through the public link in Stripe test mode, hit each plan limit, and check RTL and dark mode.
- Run `php artisan route:list` and the `FindDuplicateRouteNames` command to confirm there are no duplicate route names.

## Decisions to confirm
1. Both modules go in core (not packages): recommended.
2. `max_invoices` counts the total, not per month: recommended for simplicity.
3. Wiring the cosmetic user and storage limits is in scope: it changes behaviour for existing plans.
4. Adding the `barryvdh/laravel-dompdf` composer package for PDF output.
