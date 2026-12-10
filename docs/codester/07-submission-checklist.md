# FlowLedger – Codester Submission Checklist

Based on the official Codester 9-step guide (`official_step_codester.md`).

## Step 1 – Fine-tune the item
- [ ] Fresh install works end to end with the installer
- [ ] `migrate:fresh --seed` runs without errors
- [ ] Demo data is available for first-time users
- [ ] Source files are organised and commented
- [ ] `config/version.php` shows the release version and matches `CHANGELOG.md`
- [ ] Remove `.env`, `storage/installed`, logs, `node_modules` and any personal data from the package
- [ ] Set `APP_DEBUG=false` in the packaged `.env.example`
- [ ] Test all modules: plans, payments, tasks, invoices, quotes, recurring invoices, settings, languages

## Step 2 – Images
- [ ] Preview image 800 × 400 (`preview.png`)
- [ ] Icon image 200 × 200 (`icon.png`)

## Step 3 – Demo site
- [ ] Demo URL works inside an iframe
- [ ] Demo logins listed in the description
- [ ] Gateways in test mode, demo reset scheduled

## Step 4 – Descriptions
- [ ] Short description (≤ 130 characters), from `03-codester-listing.md`
- [ ] Full description (description, features, requirements), spell-checked, pasted as plain text

## Step 5 – Video (optional)
- [ ] 90 seconds or less, uploaded to YouTube

## Step 6 – Screenshots
- [ ] 3 to 9 cropped screenshots in `screenshots.zip` (see `05-images-and-screenshots-guide.md`)

## Step 7 – Documentation (compulsory)
- [ ] `documentation` folder inside the main zip containing:
  - `01-installation-guide.md` (convert to HTML or PDF if you prefer)
  - `02-user-documentation.md`
  - `06-recurring-invoices-explained.md`
  - `CHANGELOG.md`
  - `09-version-and-support.md`
- [ ] Author and support information included

## Step 8 – Profile
- [ ] Avatar, bio, contact details and links filled in

## Step 9 – Upload
- [ ] Main item `.zip` (code + documentation)
- [ ] Preview image, icon image
- [ ] Item descriptions text
- [ ] Demo URL, YouTube URL
- [ ] Screenshots `.zip`

## After submission
Review takes about 1 to 2 business days. If it is soft-rejected, fix the listed issues and upload again.

---

## Recommended package structure

```
FlowLedger-v1.0.0.zip
├── source/            (contents of the main folder, built assets included)
├── documentation/
│   ├── installation-guide
│   ├── user-documentation
│   ├── recurring-invoices
│   └── CHANGELOG.md
└── README.txt         (a short note pointing to the documentation)
```
