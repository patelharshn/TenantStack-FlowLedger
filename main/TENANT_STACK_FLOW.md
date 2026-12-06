# Tenant Stack – SaaS Base Project

Stack: Laravel 12 (PHP >= 8.2), Inertia + React/TypeScript, Vite, Spatie Permissions, Spatie Media Library.
Project root: `main_file/`.

---

## 1. Overview (SaaS-Only)

**Tenant Stack** is a dedicated **SaaS-only** multi-tenant base project extracted from the reference architecture for building future SaaS products (e.g., CodeCanyon releases).

- **Roles:**
  - `superadmin` (`superadmin@example.com` / `1234`): Platform owner — manages Companies, Plans, Coupons, Bank Transfer Requests, Orders, Email Templates, Languages, Media Library, and System/Payment Settings.
  - `company` (`company@example.com` / `1234`): Tenant — manages their own Dashboard, Staff Users & Roles, Plan Subscriptions, My Orders, My Bank Transfer Requests, Media Library, Profile, and Company Settings.
- **`isSaaS()`** (`app/Helpers/Helper.php`) always returns `true`.

---

## 2. Installation Wizard (`/install`)

Guarded by `app/Http/Middleware/CheckInstallation.php`:
- Before `storage/installed` exists, all routes redirect to `/install`.
- After `storage/installed` is created, `/install*` redirects to `/dashboard` (except `/install/final`).

Steps:
1. **Welcome** (`/install`)
2. **Requirements** (`/install/requirements`) – PHP >= 8.2 and required extensions.
3. **Permissions** (`/install/permissions`) – Checks `storage/` and `bootstrap/cache/` are writable.
4. **Environment** (`/install/environment`) – App Name (default: `Tenant Stack`), URL, Timezone, Database credentials. Writes `.env` and clears caches.
5. **Database** (`/install/database`) – Runs `migrate:fresh` and `db:seed` (SaaS-only: Super Admin + Company, Plans/Coupons/Orders/Bank Transfer/Stripe/PayPal permissions, Default Settings, Email Templates, Notifications).
6. **Final** (`/install/final`) – Creates `storage/installed` and displays default credentials.

CLI alternative: `php artisan app:install [--force]`.

---

## 3. Update Wizard (`/updater`)

Handled by `routes/updater.php` and `UpdaterController` (`resources/js/pages/Updater/Index.tsx`).

---

## 4. Included Modules & Common Components

- **Auth & Profile:** Login, Register, Forgot/Reset Password, Email Verification, Profile (`resources/js/pages/auth/`, `resources/js/pages/profile/`).
- **Dashboards:** `SuperAdminDashboard.tsx` and `dashboard.tsx`.
- **Access Control:** Users (`users/`), Roles & Permissions (`roles/`), Impersonation, Login History.
- **SaaS Billing:** Plans (`plans/`), Coupons (`coupons/`), Orders (`orders/`), Bank Transfer Requests (`bank-transfer/`), Stripe & PayPal payment flows.
- **Settings (`settings/`):** Brand, System, Currency, Email, Email Notifications, Storage, SEO, Cookie, Cache Clear, Bank Transfer, Stripe, PayPal.
- **Communication & Assets:** Email Templates (`EmailTemplates/`), Media Library (`media-library.tsx`), Languages (`languages/`).
- **Reusable UI Components (`resources/js/components/ui/`):** `button.tsx`, `search-input.tsx`, `filter-button.tsx`, `pagination.tsx`, `per-page-selector.tsx`, `data-table.tsx`, `list-grid-toggle.tsx`, `confirmation-dialog.tsx`, `dialog.tsx`, `tabs.tsx`, `select.tsx`, `input.tsx`, `card.tsx`, etc.

---

## 5. Build

After editing frontend files in `resources/js/`:
```bash
npm run build
```
