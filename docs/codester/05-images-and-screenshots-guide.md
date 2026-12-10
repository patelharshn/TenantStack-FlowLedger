# FlowLedger – Images, Screenshots and Video Guide for Codester

Codester's own guide says the full description should be text only. Images in the description are being phased out, so feature images go in the **Screenshots** section instead. Follow this plan to show every feature.

---

## 1. Required Images

| Asset | Size | Format | Notes |
|---|---|---|---|
| Preview image | 800 × 400 px | PNG or JPG | Product name, a very short tagline, 3 or 4 feature words, and one screenshot or a laptop mockup. Very little text. |
| Icon image | 200 × 200 px | PNG or JPG | A simple logo: a flow arrow and a ledger line, or the letter "F". Do not use a screenshot. |
| Screenshots | any size, 3 to 9 images | PNG or JPG, delivered in one ZIP | Crop to the product only; no messy desktop. |

### Preview image text (suggested)
- Title: **FlowLedger**
- Tagline: *SaaS Task Manager + Invoicing*
- Chips: Kanban · Invoices · Stripe · PayPal · White Label · 16 Languages

---

## 2. The 9 Screenshots (one per selling point)

Use professional test data: realistic client names, a real-looking project, sensible amounts. Use the same theme colour in every shot. Name the files in order.

| # | File name | Page to capture | What to show / caption |
|---|---|---|---|
| 1 | `01-dashboard.png` | Company dashboard | Statistics and the **plan usage progress bars** for projects, tasks, clients and invoices. Caption: *Dashboard with plan usage* |
| 2 | `02-kanban-board.png` | Project board | Three or four columns with colour labels, assignees and due dates. Caption: *Drag-and-drop Kanban board* |
| 3 | `03-invoice-builder.png` | Create invoice | Line items, tax, discount, live totals panel. Caption: *Invoice builder with live totals* |
| 4 | `04-invoice-share-page.png` | Public invoice page | Invoice with the **Pay with Card** and **Pay with PayPal** buttons. Caption: *One link, online payment* |
| 5 | `05-plans-limits.png` | Plans (super admin form or plan cards) | Prices and limits for users, storage, projects, tasks, clients, invoices. Caption: *Subscription plans with limits* |
| 6 | `06-recurring-invoices.png` | Recurring invoices list | Several schedules with frequency, next run date and status. Caption: *Automated recurring billing* |
| 7 | `07-white-label-settings.png` | Settings → Brand Settings | Logo upload, colours, layout options. Caption: *White label branding* |
| 8 | `08-languages.png` | Languages page | The language list with the create-language button. Caption: *16 languages + create your own* |
| 9 | `09-email-templates.png` | Email Templates editor | An invoice template with variables. Caption: *Editable email templates* |

### Optional extra images (use them in the video, social posts, or the documentation)
- Super admin dashboard
- Bank transfer request review
- Payment gateway settings (Stripe, PayPal)
- Email settings with the test button
- Quote with Accept / Decline
- Roles and permissions matrix
- Dark mode and RTL (Arabic) version of the board
- Mobile view of the invoice page

---

## 3. How to Capture Good Screenshots

1. Use a clean browser window at 1440 × 900, 100 % zoom. Hide bookmarks and extensions.
2. Fill the app with demo data first: 6 to 8 clients, 3 projects, 20 tasks with labels, 10 invoices with mixed statuses (draft, sent, partial, paid, overdue).
3. Capture only the application window and crop the browser frame.
4. Save as PNG. Keep each file under 1 MB if possible.
5. Put all screenshots in one folder named `screenshots` and compress it into `screenshots.zip`.

---

## 4. Optional Product Video (max 90 seconds)

| Seconds | Scene |
|---|---|
| 0–8 | Logo and tagline |
| 8–25 | Create a project, drag a task across the board |
| 25–45 | Build an invoice, send it, client pays on the share link |
| 45–60 | Recurring invoice schedule and the dashboard usage bars |
| 60–75 | Super admin: plans, Stripe, PayPal, bank transfer |
| 75–90 | White label, languages, and a closing call to action |

Use soft background music and upload to YouTube, then paste the link in the submission form.

---

## 5. Demo Site Tips

- Host on a fast server; Codester runs the demo in an iframe, so test it there.
- Keep Stripe and PayPal in test or sandbox mode.
- Reset the demo database on a schedule.
- Disable password changes on the demo accounts.
