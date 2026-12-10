<?php

namespace App\Console\Commands;

use App\Models\RecurringInvoice;
use App\Services\InvoiceService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class GenerateRecurringInvoices extends Command
{
    protected $signature = 'invoices:generate-recurring';
    protected $description = 'Generate invoices from the due recurring invoice schedules';

    public function handle()
    {
        $schedules = RecurringInvoice::with('client')
            ->where('status', 'active')
            ->whereDate('next_run_date', '<=', now()->toDateString())
            ->get();

        $generated = 0;

        foreach ($schedules as $schedule) {
            // Stop at the end date
            if ($schedule->end_date && $schedule->next_run_date->gt($schedule->end_date)) {
                $schedule->status = 'completed';
                $schedule->save();
                continue;
            }

            if (!$schedule->client) {
                Log::warning('Recurring invoice skipped: client not found.', ['recurring_id' => $schedule->id]);
                continue;
            }

            // Each tenant is checked against its own plan invoice limit
            $limit = canCreateResource('invoices', 'max_invoices', $schedule->created_by);
            if (!$limit['can_create']) {
                Log::warning('Recurring invoice skipped: invoice limit reached.', ['recurring_id' => $schedule->id, 'company_id' => $schedule->created_by]);
                $this->warn('Skipped schedule #' . $schedule->id . ': invoice limit reached.');
                continue;
            }

            $template = $schedule->template_data ?? [];
            if (empty($template['items'])) {
                Log::warning('Recurring invoice skipped: no line items.', ['recurring_id' => $schedule->id]);
                continue;
            }

            $dueDays = (int) ($template['due_days'] ?? 0);

            $invoice = InvoiceService::save(null, [
                'type' => 'invoice',
                'client_id' => $schedule->client_id,
                'issue_date' => now()->toDateString(),
                'due_date' => now()->addDays($dueDays)->toDateString(),
                'notes' => $template['notes'] ?? null,
                'terms' => $template['terms'] ?? null,
                'discount_type' => $template['discount_type'] ?? 'fixed',
                'discount_value' => $template['discount_value'] ?? 0,
                'recurring_id' => $schedule->id,
            ], $template['items'], $schedule->created_by, $schedule->creator_id);

            if ($schedule->auto_send) {
                $notice = company_setting('Invoice Sent', $schedule->created_by)
                    ?? \App\Models\Notification::where('action', 'Invoice Sent')->where('type', 'mail')->value('status')
                    ?? 'on';

                if ($notice == 'on') {
                    $result = InvoiceService::sendEmail($invoice, 'Invoice Sent');
                    if ($result['is_success']) {
                        $invoice->status = 'sent';
                        $invoice->sent_at = now();
                        $invoice->save();
                    } else {
                        Log::warning('Recurring invoice could not be emailed: ' . $result['error'], ['invoice_id' => $invoice->id]);
                    }
                }
            }

            $next = InvoiceService::advanceDate($schedule->next_run_date, $schedule->frequency);
            $schedule->next_run_date = $next->toDateString();
            $schedule->last_run_at = now();
            if ($schedule->end_date && $next->gt($schedule->end_date)) {
                $schedule->status = 'completed';
            }
            $schedule->save();

            $generated++;
        }

        $this->info('Generated ' . $generated . ' recurring invoice(s).');

        return Command::SUCCESS;
    }
}
