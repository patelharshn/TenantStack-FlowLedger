# How Recurring Invoices Work in FlowLedger

A **recurring invoice** is a schedule. You set it up once, and FlowLedger creates a normal invoice from it again and again, on the date you choose, without you doing anything.

Typical uses: monthly retainers, hosting fees, subscriptions, rent, yearly maintenance contracts.

---

## 1. What You Set Up

Go to **Invoicing → Recurring Invoices → Create**.

| Field | Meaning |
|---|---|
| Client | Who receives each invoice. |
| Frequency | Weekly, monthly, quarterly or yearly. |
| Next run date | The date the first (or next) invoice is generated. |
| End date | Optional. The schedule stops after this date. |
| Auto send | If on, each generated invoice is emailed to the client automatically. |
| Template | The line items, notes, terms, discount, and the number of due days copied into every invoice. |
| Status | Active or paused. Only active schedules run. |

---

## 2. What Happens Every Day

A daily scheduled command, `invoices:generate-recurring`, runs through the cron job. For each **active** schedule whose **next run date is today or earlier**, it does this:

1. **End date check.** If the next run date is past the end date, the schedule is marked **completed** and nothing is created.
2. **Client check.** If the client no longer exists, the schedule is skipped and the reason is written to the log.
3. **Plan limit check.** FlowLedger checks the company's *maximum invoices* limit. If the limit is reached, this schedule is skipped and a warning is written to the log. The schedule is not lost; it runs again on the next daily run once there is room (for example after an upgrade).
4. **Template check.** A schedule without line items is skipped and logged.
5. **Create the invoice.** A new invoice is made from the template with today's issue date, a due date of today plus the template's due days, the next invoice number, and the totals recalculated on the server. The invoice is linked back to the schedule.
6. **Auto send.** If *auto send* is on and the *Invoice Sent* notification is enabled, the invoice is emailed with its payment link. When the email succeeds, its status becomes **sent**; otherwise it stays **draft** and a warning is logged.
7. **Advance the schedule.** The next run date moves forward by one period (a week, month, quarter or year). If the new date is after the end date, the schedule becomes **completed**.

---

## 3. Example

> Client: Acme Ltd · Frequency: monthly · Next run date: 1 January · End date: 31 December · Auto send: on

- 1 January: invoice **INV-0007** is created and emailed. Next run date becomes 1 February.
- 1 February: invoice **INV-0008** is created and emailed. Next run date becomes 1 March.
- …and so on until the next run date passes 31 December, when the schedule is marked completed.

---

## 4. Daily Overdue Handling

A second daily command, `invoices:mark-overdue`, changes unpaid invoices past their due date to **overdue**, expires old quotes, and can send payment reminders using the *Payment Reminder* email template. Generated recurring invoices follow the same rules as any other invoice.

---

## 5. Good to Know

- Changing a schedule's template affects **future** invoices only. Invoices already generated stay as they are.
- Pause a schedule to stop it without deleting it; set it back to active to resume.
- Each generated invoice is a normal invoice: it can be paid online through its share link, recorded manually, or cancelled.
- If a run is missed (for example the server was off), the schedule runs on the next day the command executes, because it picks up every schedule whose date is today or earlier.
- The cron job is **required**. See the installation guide, section 6.

---

## 6. Troubleshooting

| Symptom | Check |
|---|---|
| Nothing is generated | The cron job is running, the status is active, and the next run date is today or earlier. |
| One company is not generating | Its plan's *maximum invoices* limit is reached. |
| Invoices are created but not emailed | *Auto send* is on, the *Invoice Sent* email notification is enabled, and Email Settings are correct. See the warnings in `storage/logs/laravel.log`. |
| You want to test it | Run `php artisan invoices:generate-recurring` by hand on a schedule whose next run date is today. |
