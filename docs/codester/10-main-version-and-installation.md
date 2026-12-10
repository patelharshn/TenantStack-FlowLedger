# FlowLedger – Main Version Guide and Client Installation Steps

This document is for the team. **Part 1** explains how to build the client package (the "main version"). **Part 2** is the installation guide to give to the client.

---

# Part 1 – How to Create the Main Version (for the team)

Always build from a **copy** of the project. Never zip the working project.

## 1. Copy the project

Copy the `main` folder to a new, empty folder (for example `FlowLedger-main-version`). All the steps below are done in that copy only.

## 2. Prepare the code

Run these commands inside the copy:

```bash
composer install --no-dev --optimize-autoloader
npm run build
```

- `vendor/` **stays** in the package, so the client does not need Composer.
- `node_modules/` **stays** in the package (as decided).
- `public/build/` **stays**. It holds the compiled interface; the client does not need Node.

## 3. Remove files that must not go to the client

Delete these from the copy.

**Folders**

| Remove | Reason |
|---|---|
| `.git/`, `.github/`, `.idea/`, `.vscode/`, `.fleet/` | Developer files |
| `tests/` | Developer tests |
| `public/hot` (if present) | Dev-server marker, breaks the interface in production |
| `public/storage` | A symbolic link created on your machine. It can be broken on the client's server. The installer creates a fresh one (see section 5). |

**Files**

| Remove | Reason |
|---|---|
| `phpunit.xml`, `.phpunit.result.cache` | Developer test files |
| `.gitignore`, `.gitattributes`, `.editorconfig` | Developer files |
| `storage/installed` | Must not exist, otherwise the installer thinks the product is already installed |
| `storage/app/cookie_data.csv` | Your own test data |
| All `.md` files in the project root | Internal notes: `AI_ASSISTANT_USAGE.md`, `CRUD_FLOW_DOCUMENTATION.md`, `CRUD_GENERATOR.md`, `CodeCanyon_Development_Compliance_Reference.md`, `FORMATS.md`, `KANBAN_INTEGRATION_GUIDE.md`, `MAIN_VERSION_STEPS.md`, `PACKAGE_EXTENSIONS.md`, `PACKAGE_GENERATOR_COMMANDS.md`, `PACKAGE_SETTINGS_GUIDE.md`, `TENANT_STACK_FLOW.md` and any chat-export `.md` files |

Do **not** remove `LICENSE`, `composer.json`, `composer.lock`, `package.json`, `package-lock.json`, `artisan`, `index.php` or `.htaccess`.

**Empty these folders, but keep the folders themselves** (the installer and the app need them to exist):

- `storage/logs/`
- `storage/framework/cache/`, `storage/framework/sessions/`, `storage/framework/views/`, `storage/framework/testing/`
- `bootstrap/cache/` (keep the folder, delete cached files such as `config.php`, `routes-*.php`, `services.php`, `packages.php` if they were generated on your machine)

**Keep `storage/app/public/` exactly as it is**, including the `media` folder with the default images (logo, favicon and so on). Do not empty it.

Put a blank `.gitignore` file (or any small placeholder file) inside each empty folder so the folder is not lost when the package is zipped.

## 4. Replace the `.env` file values

Keep the `.env` file in the package, but replace the values with these generic ones:

```env
APP_NAME="FlowLedger"
APP_ENV=production
APP_KEY=base64:YOUR-EXISTING-KEY-FROM-THE-TEMPLATE
APP_DEBUG=false
APP_TIMEZONE=UTC
APP_URL="http://localhost"

APP_LOCALE=en
APP_FALLBACK_LOCALE=en
APP_FAKER_LOCALE=en_US

LOG_CHANNEL=stack
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST="127.0.0.1"
DB_PORT="3306"
DB_USERNAME=test
DB_PASSWORD=test
DB_DATABASE=test

SESSION_DRIVER=file
SESSION_LIFETIME=120
CACHE_DRIVER=file
CACHE_STORE=file
QUEUE_CONNECTION=database

MAIL_MAILER=log
MAIL_FROM_ADDRESS="noreply@example.com"
MAIL_FROM_NAME="${APP_NAME}"

VITE_APP_NAME="${APP_NAME}"
```

- `APP_URL` is `http://localhost`.
- `DB_USERNAME`, `DB_PASSWORD` and `DB_DATABASE` are all `test`.
- **Remove every other key** that holds your own secrets (mail passwords, Stripe or PayPal keys, API keys). Your working `.env` must never be shipped.
- The installer rewrites this file with the client's own values.

## 5. The `storage:link` problem (already handled)

The product needs `public/storage` to show uploaded files. Many hosts do not let clients run `php artisan storage:link`.

- `create-main-version.bat` runs `php artisan storage:link --relative` in the build copy (step 6) to check that the link works, and keeps `storage/app/public/media` as it is.
- A link made on your computer cannot be moved to another server reliably, so by default the script **removes the link before zipping** (`KEEP_STORAGE_LINK=0`). The installer creates a correct link automatically after the database step. If an old or broken link exists, it replaces it. If the host blocks links, the install still finishes, the problem is written to `storage/logs/laravel.log`, and the client can use the fallback in Part 2, section 5.
- To keep the link inside the zip instead, set `KEEP_STORAGE_LINK=1` in the script. Many hosting extractors do not restore links from a zip, so test it on a clean server first.

---

## 6. Test the package before you release it

Unzip the finished package on a clean server (or a fresh folder in XAMPP), then:

1. Open `/install` and finish all steps with a **new, empty database**.
2. Log in with the default credentials shown on the final step.
3. Upload a file in the Media Library and confirm it displays.
4. Create a plan, a client and an invoice.
5. Confirm `storage/logs/laravel.log` has no errors.

Only release the package after this test passes.

## 7. Create the zip

Zip the **contents** of the copy (so the client sees the folders and files straight away, not an extra parent folder). Add the documentation as a separate `documentation` folder next to the code zip, or inside the main zip, as required by the marketplace.

## 8. Release checklist

- [ ] `config/version.php` has the new version and matches `CHANGELOG.md`
- [ ] `composer install --no-dev --optimize-autoloader` was run
- [ ] `npm run build` was run, and `public/hot` does not exist
- [ ] `public/storage` removed, `storage/installed` removed
- [ ] `.env` values replaced (`APP_URL` = `http://localhost`, DB values = `test`)
- [ ] All `.md` files and `tests/` removed from the root
- [ ] Empty `storage` and `bootstrap/cache` folders kept with placeholders
- [ ] Fresh install tested end to end
- [ ] Documentation folder added

---

# Part 2 – Installation Steps for the Client

## Requirements

- PHP 8.2 or higher with these extensions: OpenSSL, PDO (MySQL), Mbstring, Tokenizer, XML, Ctype, JSON, cURL, Zip, GD, Fileinfo, BCMath
- MySQL 5.7+ or MariaDB 10.3+
- Apache with `mod_rewrite` (or Nginx)

## Steps

1. **Copy the files.** Unzip the package and copy **all items of the `main` folder** to your domain's root folder (for example `public_html`). Include hidden files such as `.env` and `.htaccess`.
2. **Create the database.** In your hosting panel (cPanel, Plesk or similar), create an **empty database** and a **database user**. Give that user **all permissions** on the database. Write down the database name, username and password.
3. **Open the installer.** Go to `https://your-domain.com/install` in your browser and follow the installer steps:
   1. Welcome
   2. Requirements check
   3. Folder permissions check
   4. Environment: enter your application name, domain URL, timezone and the database name, username and password from step 2
   5. Database: the installer creates the tables and the default data
   6. Final
4. **Log in.** The **final step shows the default login credentials**. Use them to log in.
5. **Change the default password.** After the installation is done, open **Profile → Change Password** and change the default passwords of every default user, for your security.

## Setting up the daily job (required for recurring invoices)

Add one cron job in your hosting panel to run every minute:

```
* * * * * cd /path/to/your/domain/folder && php artisan schedule:run >> /dev/null 2>&1
```

## Folder permissions

If the installer says a folder is not writable, set these to `775` (or `755` if the host runs PHP as your own user): `storage/` (and everything inside it) and `bootstrap/cache/`.

## Fallback if uploaded files do not display

The installer creates the `public/storage` link automatically. If your host blocked it and uploaded files do not display, create the link manually in one of these ways:

- **Command line:** `php artisan storage:link`
- **cPanel File Manager:** in `public_html`, ask your host's support to create a symbolic link named `storage` inside `public` that points to `storage/app/public`.

## Common problems

| Problem | Solution |
|---|---|
| Opening the domain shows a directory listing or a blank page | The domain must point to the folder that contains `index.php`. Check that `.htaccess` was copied. |
| `500` error | Check `storage/logs/laravel.log`. Check the PHP version and folder permissions. |
| Installer says the database connection failed | Re-check the database name, username, password and that the user has all permissions. |
| Redirected back to `/install` | The `storage/installed` file is missing. Run the installer again. |
| Interface looks broken | Confirm the `public/build` folder was uploaded completely and that the browser cache is cleared. |
| Emails are not sent | Open **Settings → Email Settings**, enter SMTP details and use the test button. |

## Support

Contact us through the marketplace item page. Please include your version number (open `/updater` or run `php artisan app:version`) and the last lines of `storage/logs/laravel.log`.
