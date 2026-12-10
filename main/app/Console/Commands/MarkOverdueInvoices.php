<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Services\InvoiceService;
use Illuminate\Console\Command;

class MarkOverdueInvoices extends Command
{
    protected $signature = 'invoices:mark-overdue';
    protected $description = 'Mark unpaid invoices past their due date as overdue, expire old quotes and send payment reminders';

    public function handle()
    {
        $today = now()->toDateString();

        $overdue = Invoice::where('type', 'invoice')
            ->whereIn('status', ['sent', 'partial'])
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', $today)
            ->update(['status' => 'overdue']);

        $expired = Invoice::where('type', 'quote')
            ->where('status', 'sent')
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', $today)
            ->update(['status' => 'expired']);

        // Weekly reminders for overdue invoices when the company has the reminder notification on
        $reminded = 0;
        $invoices = Invoice::with('client')
            ->where('type', 'invoice')
            ->where('status', 'overdue')
            ->where(function ($q) {
                $q->whereNull('reminded_at')->orWhere('reminded_at', '<=', now()->subDays(7));
            })
            ->get();

        foreach ($invoices as $invoice) {
            $notice = company_setting('Payment Reminder', $invoice->created_by)
                ?? \App\Models\Notification::where('action', 'Payment Reminder')->where('type', 'mail')->value('status')
                ?? 'on';

            if ($notice != 'on') {
                continue;
            }

            $result = InvoiceService::sendEmail($invoice, 'Payment Reminder');
            if ($result['is_success']) {
                $invoice->reminded_at = now();
                $invoice->save();
                $reminded++;
            }
        }

        $this->info("Overdue: {$overdue}, expired quotes: {$expired}, reminders sent: {$reminded}.");

        return Command::SUCCESS;
    }
}
