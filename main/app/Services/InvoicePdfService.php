<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\User;

class InvoicePdfService
{
    /**
     * Data used by the PDF / printable view, branded from the company settings.
     */
    public static function viewData(Invoice $invoice): array
    {
        $invoice->loadMissing(['client', 'items', 'payments']);
        $company = User::find($invoice->created_by);
        $settings = getCompanyAllSetting($invoice->created_by);
        $currency = $invoice->client?->currency ?: null;

        return [
            'invoice' => $invoice,
            'company' => $company,
            'settings' => $settings,
            'companyName' => $settings['titleText'] ?? ($company->name ?? config('app.name')),
            'companyAddress' => $settings['invoice_company_address'] ?? '',
            'footer' => $settings['invoice_footer'] ?? '',
            'money' => fn ($amount) => formatCompanyCurrency($amount, $invoice->created_by, $currency),
        ];
    }

    public static function isPdfAvailable(): bool
    {
        return class_exists(\Barryvdh\DomPDF\Facade\Pdf::class);
    }

    public static function fileName(Invoice $invoice, string $extension = 'pdf'): string
    {
        return preg_replace('/[^A-Za-z0-9_\-]/', '_', $invoice->number) . '.' . $extension;
    }

    /**
     * Returns the binary PDF when the dompdf package is installed, otherwise null.
     */
    public static function renderPdf(Invoice $invoice): ?string
    {
        if (!self::isPdfAvailable()) {
            return null;
        }

        return \Barryvdh\DomPDF\Facade\Pdf::loadView('invoices.pdf', self::viewData($invoice))
            ->setPaper('a4')
            ->output();
    }

    /**
     * Download response: real PDF when available, otherwise a printable HTML page.
     */
    public static function download(Invoice $invoice)
    {
        $pdf = self::renderPdf($invoice);

        if ($pdf !== null) {
            return response($pdf, 200, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="' . self::fileName($invoice) . '"',
            ]);
        }

        $html = view('invoices.pdf', array_merge(self::viewData($invoice), ['printable' => true]))->render();

        return response($html, 200, [
            'Content-Type' => 'text/html; charset=UTF-8',
            'Content-Disposition' => 'inline; filename="' . self::fileName($invoice, 'html') . '"',
        ]);
    }
}
