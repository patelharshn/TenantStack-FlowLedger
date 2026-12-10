# FlowLedger – Version Check and Support Process

Every support request starts with one question: **which version is installed?** The answer tells you whether the buyer needs an update or whether the problem is a real bug that needs a fix on their server.

---

## 1. Where the Version Lives

The version is stored in one file:

```
config/version.php
```

```php
return [
    'name' => 'FlowLedger',
    'version' => '1.0.0',
    'release_date' => '2026-12-06',
];
```

**Release rule:** change `version` and `release_date` in this file for every release, and add the same version to `CHANGELOG.md`.

---

## 2. How the Buyer Can Show the Version

### Option A – In the application (easiest)
Log in as Super Admin or Company and open **/updater**. The page shows
`Current version: v1.0.0 (2026-12-06)` under the title.

### Option B – Command line
```bash
php artisan app:version
```
Output:

| Item | Example |
|---|---|
| Product | FlowLedger |
| Version | 1.0.0 |
| Release date | 2026-12-06 |
| Last install/update | update 2026-12-06 12:22:53 |
| Laravel | 12.x |
| PHP | 8.3.x |
| Database | mysql 10.4.x |
| Environment | production |

### Option C – Open the file
Open `config/version.php` through FTP or the hosting file manager.

---

## 3. Support Flow

1. **Ask for the version** (ask the buyer to paste the `php artisan app:version` output or a screenshot of `/updater`).
2. **Compare with the latest version** in `CHANGELOG.md`.
3. Decide:

| Situation | Action |
|---|---|
| Buyer's version is older and the changelog says the issue is fixed | Ask the buyer to back up and update to the latest version (see the update steps in the installation guide, section 10). No fix needed. |
| Buyer is on the latest version and the problem is reproducible | Treat it as a bug. Ask for the details in section 4, fix it, and release a new version or send a patch. |
| Buyer is on the latest version and the problem is the server (PHP version, permissions, missing extension, mail) | Point to the troubleshooting table in the installation guide. |
| Buyer modified the code | Support covers the original code only. |
| Support period has ended | Offer extended support or a paid service (`08-pricing.md`). |

4. **Confirm the fix** with the buyer, and ask them to run `php artisan app:version` again if an update was applied.

---

## 4. What to Ask For in a Bug Report

Copy this template into your reply:

```
Hello, thanks for contacting us. Please send:

1. Output of:  php artisan app:version
2. The page or action where the problem happens
3. Steps to reproduce it
4. What you expected and what happened instead
5. The last lines of storage/logs/laravel.log
6. A screenshot (hide any private data)
7. Your Codester purchase code / username
```

---

## 5. Update Instructions to Send to the Buyer

```
1. Back up your files and your database.
2. Upload the new files over the old ones. Do NOT overwrite .env or the storage folder.
3. Log in as Super Admin or Company, open /updater and click Update.
   (or run:  php artisan migrate --force  and  php artisan db:seed --force )
4. Open Settings > Cache Settings and clear the cache.
5. Run  php artisan app:version  and confirm the new version.
```

---

## 6. Version Numbering

Use semantic versions: `MAJOR.MINOR.PATCH`

| Change | Example |
|---|---|
| Bug fix only | 1.0.0 → 1.0.1 |
| New feature, backward compatible | 1.0.1 → 1.1.0 |
| Big change that needs special upgrade steps | 1.1.0 → 2.0.0 |

Each release needs: the new number in `config/version.php`, an entry in `CHANGELOG.md`, and upgrade notes if the database or settings change.

---

## 7. Support Log (optional template)

| Date | Buyer | Version | Issue | Result (update / bug fix / server) |
|---|---|---|---|---|
| | | | | |
