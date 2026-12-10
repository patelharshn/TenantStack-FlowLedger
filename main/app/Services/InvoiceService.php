<?php

namespace App\Services;

use App\Mail\InvoiceMail;
use App\Models\EmailTemplate;
use App\Models\EmailTemplateLang;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\InvoicePayment;
use App\Models\Setting;
use App\Models\Tax;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use InvalidArgumentException;

class InvoiceService
{
    /**
     * Next document number for a tenant. Must run inside a DB transaction.
     * The unique index on (created_by, number) is the final guard against duplicates.
     */
    public static function nextNumber(string $type, $companyId): string
    {
        $isQuote = $type === 'quote';
        $prefixKey = $isQuote ? 'quote_prefix' : 'invoice_prefix';
        $nextKey = $isQuote ? 'quote_next_number' : 'invoice_next_number';

        $prefix = company_setting($prefixKey, $companyId) ?: ($isQuote ? 'QUO-' : 'INV-');

        $setting = Setting::where('key', $nextKey)->where('created_by', $companyId)->lockForUpdate()->first();
        $next = $setting ? max(1, (int) $setting->value) : 1;

        do {
            $number = $prefix . str_pad((string) $next, 4, '0', STR_PAD_LEFT);
            $exists = Invoice::where('created_by', $companyId)->where('number', $number)->exists();
            if ($exists) {
                $next++;
            }
        } while ($exists);

        setSetting($nextKey, $next + 1, $companyId);

        return $number;
    }

    /**
     * Resolve the tax rate snapshot of every line from the tenant's own taxes.
     */
    public static function resolveItems(array $items, $companyId): array
    {
        $taxes = Tax::where('created_by', $companyId)->pluck('rate', 'id');

        return array_map(function ($item) use ($taxes) {
            $taxId = $item['tax_id'] ?? null;
            $item['tax_id'] = $taxId && isset($taxes[$taxId]) ? $taxId : null;
            $item['tax_rate'] = $item['tax_id'] ? (float) $taxes[$item['tax_id']] : 0;

            return $item;
        }, $items);
    }

    /**
     * Create or update a document with its items; totals are always computed here.
     */
    public static function save(?Invoice $invoice, array $data, array $items, $companyId, $creatorId = null): Invoice
    {
        return DB::transaction(function () use ($invoice, $data, $items, $companyId, $creatorId) {
            $type = $invoice->type ?? ($data['type'] ?? 'invoice');
            $calc = InvoiceCalculator::calculate(
                self::resolveItems($items, $companyId),
                $data['discount_type'] ?? 'fixed',
                $data['discount_value'] ?? 0
            );

            if (!$invoice) {
                $invoice = new Invoice();
                $invoice->type = $type;
                $invoice->number = self::nextNumber($type, $companyId);
                $invoice->payment_token = (string) Str::uuid();
                $invoice->status = 'draft';
                $invoice->paid_total = 0;
                $invoice->creator_id = $creatorId;
                $invoice->created_by = $companyId;
                $invoice->recurring_id = $data['recurring_id'] ?? null;
                $invoice->converted_from = $data['converted_from'] ?? null;
            }

            $invoice->client_id = $data['client_id'];
            $invoice->issue_date = $data['issue_date'];
            $invoice->due_date = $data['due_date'] ?? null;
            $invoice->notes = $data['notes'] ?? null;
            $invoice->terms = $data['terms'] ?? null;
            $invoice->discount_type = $data['discount_type'] ?? 'fixed';
            $invoice->discount_value = $data['discount_value'] ?? 0;
            $invoice->subtotal = $calc['subtotal'];
            $invoice->discount = $calc['discount'];
            $invoice->tax_total = $calc['tax_total'];
            $invoice->total = $calc['total'];
            $invoice->save();

            $invoice->items()->delete();
            foreach ($calc['items'] as $line) {
                $row = new InvoiceItem();
                $row->invoice_id = $invoice->id;
                $row->item_id = $line['item_id'] ?? null;
                $row->description = $line['description'];
                $row->qty = $line['qty'];
                $row->price = $line['price'];
                $row->tax_id = $line['tax_id'] ?? null;
                $row->tax_rate = $line['tax_rate'];
                $row->line_total = $line['line_total'];
                $row->save();
            }

            return $invoice;
        });
    }

    /**
     * Template data (JSON) of a recurring schedule built from the document lines.
     */
    public static function templateFromInvoice(Invoice $invoice): array
    {
        return [
            'notes' => $invoice->notes,
            'terms' => $invoice->terms,
            'discount_type' => $invoice->discount_type,
            'discount_value' => (float) $invoice->discount_value,
            'due_days' => $invoice->due_date ? Carbon::parse($invoice->issue_date)->diffInDays($invoice->due_date) : 0,
            'items' => $invoice->items->map(fn ($i) => [
                'item_id' => $i->item_id,
                'description' => $i->description,
                'qty' => (float) $i->qty,
                'price' => (float) $i->price,
                'tax_id' => $i->tax_id,
            ])->values()->all(),
        ];
    }

    /**
     * Record a payment with the balance guard. Throws InvalidArgumentException when it is not allowed.
     */
    public static function recordPayment(Invoice $invoice, array $payment, $creatorId = null): InvoicePayment
    {
        return DB::transaction(function () use ($invoice, $payment, $creatorId) {
            $locked = Invoice::where('id', $invoice->id)->lockForUpdate()->first();

            if (!$locked || $locked->type !== 'invoice') {
                throw new InvalidArgumentException(__('Payments can only be recorded on invoices.'));
            }
            if ($locked->status === 'paid') {
                throw new InvalidArgumentException(__('This invoice is already paid.'));
            }
            if (!in_array($locked->status, ['sent', 'partial', 'overdue'])) {
                throw new InvalidArgumentException(__('Payments can only be recorded on sent invoices.'));
            }

            $amount = round((float) $payment['amount'], 2);
            if ($amount <= 0) {
                throw new InvalidArgumentException(__('Payment amount must be greater than zero.'));
            }
            if ($amount > $locked->balance + 0.00001) {
                throw new InvalidArgumentException(__('The payment amount cannot exceed the balance due.'));
            }

            $row = new InvoicePayment();
            $row->invoice_id = $locked->id;
            $row->method = $payment['method'] ?? 'manual';
            $row->amount = $amount;
            $row->paid_at = $payment['paid_at'] ?? now();
            $row->reference = $payment['reference'] ?? null;
            $row->transaction_id = $payment['transaction_id'] ?? null;
            $row->status = 'completed';
            $row->creator_id = $creatorId;
            $row->created_by = $locked->created_by;
            $row->save();

            self::refreshPaidTotal($locked);

            return $row;
        });
    }

    /**
     * Complete a payment that was created as pending (online gateways).
     */
    public static function completePendingPayment(InvoicePayment $payment, ?string $transactionId = null): bool
    {
        return DB::transaction(function () use ($payment, $transactionId) {
            $row = InvoicePayment::where('id', $payment->id)->lockForUpdate()->first();
            if (!$row || $row->status !== 'pending') {
                return false;
            }

            $invoice = Invoice::where('id', $row->invoice_id)->lockForUpdate()->first();
            if (!$invoice || $invoice->status === 'paid' || $invoice->status === 'cancelled' || (float) $row->amount > $invoice->balance + 0.00001) {
                $row->status = 'failed';
                $row->save();

                return false;
            }

            $row->status = 'completed';
            $row->paid_at = now();
            $row->transaction_id = $transactionId ?: $row->transaction_id;
            $row->save();

            self::refreshPaidTotal($invoice);

            return true;
        });
    }

    /**
     * Recalculate paid_total from completed payments and move the status accordingly.
     */
    public static function refreshPaidTotal(Invoice $invoice): void
    {
        $paid = round((float) InvoicePayment::where('invoice_id', $invoice->id)->where('status', 'completed')->sum('amount'), 2);
        $invoice->paid_total = $paid;

        if ($paid >= (float) $invoice->total && (float) $invoice->total > 0) {
            $invoice->status = 'paid';
        } elseif ($paid > 0) {
            $invoice->status = 'partial';
        }

        $invoice->save();
    }

    /**
     * Send the document (or a reminder) by email with the PDF attached when available.
     * Returns ['is_success' => bool, 'error' => string|false].
     */
    public static function sendEmail(Invoice $invoice, string $templateName = 'Invoice Sent', $amount = null): array
    {
        $invoice->loadMissing('client');
        $companyId = $invoice->created_by;

        if (empty($invoice->client?->email)) {
            return ['is_success' => false, 'error' => __('The client does not have an email address.')];
        }

        $template = EmailTemplate::where('name', $templateName)->first();
        if (!$template) {
            return ['is_success' => false, 'error' => __('Mail not send, email not found')];
        }

        $lang = company_setting('defaultLanguage', $companyId) ?? 'en';
        $content = EmailTemplateLang::where('parent_id', $template->id)->where('lang', 'LIKE', $lang)->first()
            ?: EmailTemplateLang::where('parent_id', $template->id)->where('lang', 'en')->first();

        if (!$content || empty($content->content)) {
            return ['is_success' => false, 'error' => __('Email template content not found')];
        }

        $company = \App\Models\User::find($companyId);
        $currency = $invoice->client?->currency ?: null;
        $vars = [
            'company_name' => $company->name ?? config('app.name'),
            'client_name' => $invoice->client->name,
            'invoice_number' => $invoice->number,
            'amount' => formatCompanyCurrency($amount ?? ($invoice->type === 'invoice' && $invoice->paid_total > 0 ? $invoice->balance : $invoice->total), $companyId, $currency),
            'due_date' => $invoice->due_date ? $invoice->due_date->format('Y-m-d') : '-',
            'payment_link' => route('invoice.public', $invoice->payment_token),
        ];

        $content->from = $template->from;
        $content->content = EmailTemplate::replaceVariable($content->content, $vars);
        $content->subject = EmailTemplate::replaceVariable($content->subject, $vars);

        if (empty(company_setting('email_fromAddress', $companyId))) {
            return ['is_success' => false, 'error' => __('E-Mail has been not sent due to SMTP configuration')];
        }

        try {
            SetConfigEmail($companyId);

            $pdf = InvoicePdfService::renderPdf($invoice);
            Mail::to($invoice->client->email)->send(new InvoiceMail($content, $companyId, $pdf, InvoicePdfService::fileName($invoice)));
        } catch (\Throwable $e) {
            return ['is_success' => false, 'error' => $e->getMessage()];
        }

        return ['is_success' => true, 'error' => false];
    }

    /**
     * Send the "Payment Received" notification when it is enabled for the company.
     */
    public static function notifyPaymentReceived(Invoice $invoice, $amount): void
    {
        $companyId = $invoice->created_by;
        $enabled = company_setting('Payment Received', $companyId)
            ?? \App\Models\Notification::where('action', 'Payment Received')->where('type', 'mail')->value('status')
            ?? 'on';

        if ($enabled == 'on') {
            self::sendEmail($invoice, 'Payment Received', $amount);
        }
    }

    /**
     * Next run date for a recurring schedule.
     */
    public static function advanceDate($date, string $frequency): Carbon
    {
        $date = Carbon::parse($date);

        return match ($frequency) {
            'weekly' => $date->copy()->addWeek(),
            'quarterly' => $date->copy()->addMonthsNoOverflow(3),
            'yearly' => $date->copy()->addYearNoOverflow(),
            default => $date->copy()->addMonthNoOverflow(),
        };
    }
}
