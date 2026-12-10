# FlowLedger – Installation Guide

FlowLedger is a multi-tenant SaaS platform for **task management** and **quotes and invoicing**, built on Laravel 12 and React (Inertia). This guide takes you from a fresh server to a working installation.

---

## 1. Server Requirements

| Item | Requirement |
|---|---|
| PHP | 8.2 or higher |
| Database | MySQL 5.7+ / MariaDB 10.3+ |
| Web server | Apache (mod_rewrite enabled) or Nginx |
| Composer | 2.x (only when installing from source) |
| Node.js | 18+ (only when rebuilding the frontend) |

Required PHP extensions: `BCMath`, `Ctype`, `cURL`, `DOM`, `Fileinfo`, `GD`, `JSON`, `Mbstring`, `OpenSSL`, `PDO` (`pdo_mysql`), `Tokenizer`, `XML`, `Zip`.

Writable folders: `storage/` and `bootstrap/cache/`.

---

## 2. Upload the Files

1. Unzip the package you downloaded from Codester.
2. Upload the contents of the `main` folder to your server (for example `public_html/` or a sub-folder).
3. Point the domain's document root to the **`public`** folder if your host allows it. This is the recommended setup.
4. Make sure `storage/` and `bootstrap/cache/` are writable (`chmod -R 775`).

> If your document root cannot be changed, keep the files in the web root; the included `index.php` and `.htaccess` handle routing.

---

## 3. Create the Database

Create an empty MySQL database and a user with full access to it. Note down the database name, username, and password. You will enter them in the installer.

---

## 4. Run the Installation Wizard

Open `https://your-domain.com/install` in your browser and follow the steps:

1. **Welcome**
2. **Requirements** – the wizard checks your PHP version and extensions.
3. **Permissions** – the wizard checks that `storage/` and `bootstrap/cache/` are writable.
4. **Environment** – enter the application name, URL, timezone and database credentials. The wizard writes your `.env` file.
5. **Database** – the wizard creates all tables and seeds the default data (roles, permissions, plans, settings, email templates, notifications, and the FlowLedger permissions).
6. **Final** – the wizard creates the `storage/installed` file and shows the default login details.

### Command-line alternative

```bash
php artisan app:install
```

---

## 5. Default Login Details

| Role | Email | Password |
|---|---|---|
| Super Admin | superadmin@example.com | 1234 |
| Company | company@example.com | 1234 |

**Change both passwords immediately after your first login** (Profile → Change Password).

---

## 6. Set Up the Cron Job (required for recurring invoices)

FlowLedger uses Laravel's scheduler to generate recurring invoices and to mark invoices as overdue every day. Add **one** cron entry on your server:

```
* * * * * cd /path/to/your/project && php artisan schedule:run >> /dev/null 2>&1
```

The scheduler then runs these commands daily:

| Command | What it does |
|---|---|
| `invoices:generate-recurring` | Creates invoices from the active recurring schedules that are due. |
| `invoices:mark-overdue` | Marks unpaid invoices past their due date as overdue, expires old quotes and sends payment reminders. |

You can also run either command by hand for testing.

---

## 7. Queue Worker (optional)

The default queue driver is `database`. If you move email sending to the queue, keep a worker running:

```bash
php artisan queue:work
```

---

## 8. First Configuration Checklist

Log in as the **Super Admin** and:

1. **Settings → Brand Settings** – upload your logo, favicon, title and footer text (white label).
2. **Settings → Email Settings** – enter your SMTP details and send a test email.
3. **Settings → Currency Settings** – set the default currency and number format.
4. **Settings → Stripe / PayPal / Bank Transfer** – enable the payment gateways you want to offer for plan subscriptions.
5. **Plans** – review or create subscription plans, including the limits for users, storage, projects, tasks, clients and invoices.
6. **Languages** – enable, disable or create languages.

Then log in as a **Company** user and:

1. **Settings → Invoice Settings** – set the invoice and quote prefix, next number, default due days, default terms, default tax and the payment methods. Add the company's own Stripe and PayPal keys here to accept customer payments on invoices.
2. **Items / Taxes / Clients** – add your catalogue and customers.
3. **Projects** – create your first project and invite staff.

---

## 9. PDF Documents (optional package)

Invoice and quote PDFs use the `barryvdh/laravel-dompdf` package. If it is installed, **Download** produces a real PDF and emails carry the PDF as an attachment.

```bash
composer require barryvdh/laravel-dompdf
```

If the package is not installed, FlowLedger still works: **Download** opens a clean printable page (use the browser's *Save as PDF*), and emails are sent without an attachment.

---

## 10. Updating

1. Back up your files and your database.
2. Upload the new files over the old ones (do not overwrite `.env` or `storage/`).
3. Log in as Super Admin or Company and open the **Updater** (`/updater`) and click **Update**. This runs the new migrations and seeders. Existing data is kept.
4. Clear the cache from **Settings → Cache Settings**.

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| Blank page or 500 error | Check `storage/logs/laravel.log`; confirm folder permissions and PHP version. |
| Redirected to `/install` again | The `storage/installed` file is missing; re-run the wizard or restore the file. |
| Emails are not sent | Re-check **Email Settings** and use the **Send test email** button. |
| Recurring invoices are not created | Confirm the cron job from section 6 is running. |
| Changes in the interface do not show | Clear the browser cache and use **Settings → Cache Settings**. |
| Files will not upload | Check the allowed file types and size under **Storage Settings** and your plan's storage limit. |

---

## 12. Check Your Version

Before asking for support, note your installed version: open `/updater` while logged in as Super Admin or Company, or run `php artisan app:version`. The version is stored in `config/version.php`.

---

## 13. Support

Support is provided through the Codester item page (comments and support tab). When you contact us, include your PHP version, the error from `storage/logs/laravel.log`, and the steps to reproduce the problem.
