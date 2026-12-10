<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\InvoicePayment;
use App\Models\User;
use App\Services\InvoiceService;
use App\Services\PaypalPaymentService;
use App\Services\StripeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PublicInvoiceController extends Controller
{
    /**
     * Read-only view of a document through its share link.
     */
    public function show($token)
    {
        $invoice = $this->findInvoice($token);

        return $this->render($invoice, false);
    }

    /**
     * Payment page of an invoice.
     */
    public function pay($token)
    {
        $invoice = $this->findInvoice($token);

        return $this->render($invoice, false);
    }

    public function accept($token)
    {
        return $this->respondToQuote($token, 'accepted', __('The quote has been accepted. Thank you!'));
    }

    public function decline($token)
    {
        return $this->respondToQuote($token, 'declined', __('The quote has been declined.'));
    }

    /**
     * Start a Stripe Checkout payment (full or partial amount).
     */
    public function stripe(Request $request, $token)
    {
        $invoice = $this->findInvoice($token);
        $amount = $this->validatedAmount($request, $invoice);

        if (!is_numeric($amount)) {
            return $amount;
        }
        if (!in_array('stripe', $this->enabledMethods($invoice))) {
            return redirect()->route('pay.show', $token)->with('error', __('Stripe payments are not enabled for this invoice.'));
        }

        try {
            $company = User::find($invoice->created_by);
            $service = new StripeService($company->slug);

            $payment = $this->createPendingPayment($invoice, 'stripe', $amount);
            $orderId = 'INVPAY-' . $payment->id . '-' . strtoupper(substr(md5(uniqid('', true)), 0, 8));

            $session = $service->initiatePayment([
                'amount' => $amount,
                'product_name' => __('Invoice :number', ['number' => $invoice->number]),
                'description' => $company->name ?? '',
                'order_id' => $orderId,
                'callback_url' => route('pay.status', [$token, 'gateway' => 'stripe', 'payment' => $payment->id]),
            ]);

            $payment->transaction_id = $session->id;
            $payment->save();

            return Inertia::location($session->url);
        } catch (\Throwable $e) {
            if (isset($payment)) {
                $payment->status = 'failed';
                $payment->save();
            }

            return redirect()->route('pay.show', $token)->with('error', $e->getMessage());
        }
    }

    /**
     * Start a PayPal payment (full or partial amount).
     */
    public function paypal(Request $request, $token)
    {
        $invoice = $this->findInvoice($token);
        $amount = $this->validatedAmount($request, $invoice);

        if (!is_numeric($amount)) {
            return $amount;
        }
        if (!in_array('paypal', $this->enabledMethods($invoice))) {
            return redirect()->route('pay.show', $token)->with('error', __('PayPal payments are not enabled for this invoice.'));
        }

        try {
            $company = User::find($invoice->created_by);
            $service = new PaypalPaymentService($company->slug);

            $payment = $this->createPendingPayment($invoice, 'paypal', $amount);

            $response = $service->createOrder([
                'amount' => $amount,
                'callback_url' => route('pay.status', [$token, 'gateway' => 'paypal', 'payment' => $payment->id]),
            ]);

            if (!empty($response['success']) && !empty($response['approve_url'])) {
                $payment->transaction_id = $response['order_id'];
                $payment->save();

                return Inertia::location($response['approve_url']);
            }

            $payment->status = 'failed';
            $payment->save();

            return redirect()->route('pay.show', $token)->with('error', $response['error'] ?? __('Payment initialization failed.'));
        } catch (\Throwable $e) {
            if (isset($payment)) {
                $payment->status = 'failed';
                $payment->save();
            }

            return redirect()->route('pay.show', $token)->with('error', $e->getMessage());
        }
    }

    /**
     * Return URL of the gateways: verifies the payment and records it.
     */
    public function status(Request $request, $token)
    {
        $invoice = $this->findInvoice($token);

        $payment = InvoicePayment::where('id', $request->query('payment'))
            ->where('invoice_id', $invoice->id)
            ->first();

        if (!$payment) {
            return redirect()->route('pay.show', $token)->with('error', __('Payment not found.'));
        }
        if ($payment->status === 'completed') {
            return redirect()->route('pay.show', $token)->with('success', __('Payment completed successfully.'));
        }
        if ($payment->status === 'failed') {
            return redirect()->route('pay.show', $token)->with('error', __('The payment was not completed.'));
        }

        try {
            $company = User::find($invoice->created_by);
            $gateway = $request->query('gateway');
            $transactionId = null;

            if ($gateway === 'stripe' && $payment->method === 'stripe') {
                if ($request->query('return_type') !== 'success') {
                    return $this->failPayment($payment, $token, __('The payment was cancelled.'));
                }

                $service = new StripeService($company->slug);
                $transactionId = $service->verifySession((string) $payment->transaction_id);
            } elseif ($gateway === 'paypal' && $payment->method === 'paypal') {
                $orderToken = (string) $request->query('token');
                if ($orderToken === '' || $orderToken !== (string) $payment->transaction_id || !$request->query('PayerID')) {
                    return $this->failPayment($payment, $token, __('The payment was cancelled.'));
                }

                $service = new PaypalPaymentService($company->slug);
                $capture = $service->captureOrder($orderToken);
                $transactionId = !empty($capture['success']) ? ($capture['transaction_id'] ?? $orderToken) : null;
            }

            if (empty($transactionId)) {
                return $this->failPayment($payment, $token, __('The payment could not be verified.'));
            }

            if (InvoiceService::completePendingPayment($payment, $transactionId)) {
                InvoiceService::notifyPaymentReceived($invoice->fresh(), $payment->amount);

                return redirect()->route('pay.show', $token)->with('success', __('Payment completed successfully.'));
            }

            return redirect()->route('pay.show', $token)->with('error', __('The payment could not be applied to this invoice.'));
        } catch (\Throwable $e) {
            return redirect()->route('pay.show', $token)->with('error', $e->getMessage());
        }
    }

    private function failPayment(InvoicePayment $payment, $token, string $message)
    {
        $payment->status = 'failed';
        $payment->save();

        return redirect()->route('pay.show', $token)->with('error', $message);
    }

    private function respondToQuote($token, string $status, string $message)
    {
        $invoice = $this->findInvoice($token);

        if ($invoice->type !== 'quote' || $invoice->status !== 'sent') {
            return back()->with('error', __('This quote can no longer be changed.'));
        }

        $invoice->status = $status;
        $invoice->save();

        return back()->with('success', $message);
    }

    /**
     * Drafts are never public; unknown tokens are a 404.
     */
    private function findInvoice($token): Invoice
    {
        return Invoice::where('payment_token', $token)
            ->where('status', '!=', 'draft')
            ->with(['client', 'items'])
            ->firstOrFail();
    }

    private function enabledMethods(Invoice $invoice): array
    {
        if ($invoice->type !== 'invoice' || !in_array($invoice->status, ['sent', 'partial', 'overdue'])) {
            return [];
        }

        $settings = getCompanyAllSetting($invoice->created_by);
        $enabled = array_filter(array_map('trim', explode(',', $settings['invoice_payment_methods'] ?? '')));
        $methods = [];

        if (in_array('stripe', $enabled) && !empty($settings['stripe_secret'])) {
            $methods[] = 'stripe';
        }
        if (in_array('paypal', $enabled) && !empty($settings['paypal_client_id']) && !empty($settings['paypal_secret_key'])) {
            $methods[] = 'paypal';
        }

        return $methods;
    }

    /**
     * Amount to pay (defaults to the full balance). Returns a redirect response when invalid.
     */
    private function validatedAmount(Request $request, Invoice $invoice)
    {
        if (empty($this->enabledMethods($invoice))) {
            return redirect()->route('pay.show', $invoice->payment_token)->with('error', __('This invoice cannot be paid online.'));
        }

        $amount = $request->filled('amount') ? round((float) $request->input('amount'), 2) : $invoice->balance;

        if ($amount <= 0) {
            return redirect()->route('pay.show', $invoice->payment_token)->with('error', __('Payment amount must be greater than zero.'));
        }
        if ($amount > $invoice->balance + 0.00001) {
            return redirect()->route('pay.show', $invoice->payment_token)->with('error', __('The payment amount cannot exceed the balance due.'));
        }

        return $amount;
    }

    private function createPendingPayment(Invoice $invoice, string $method, float $amount): InvoicePayment
    {
        return DB::transaction(function () use ($invoice, $method, $amount) {
            $locked = Invoice::where('id', $invoice->id)->lockForUpdate()->first();

            if ($locked->status === 'paid') {
                throw new \InvalidArgumentException(__('This invoice is already paid.'));
            }

            $payment = new InvoicePayment();
            $payment->invoice_id = $locked->id;
            $payment->method = $method;
            $payment->amount = $amount;
            $payment->status = 'pending';
            $payment->created_by = $locked->created_by;
            $payment->save();

            return $payment;
        });
    }

    private function render(Invoice $invoice, bool $readonly)
    {
        $company = User::find($invoice->created_by);
        $settings = getCompanyAllSetting($invoice->created_by);
        $currency = $invoice->client?->currency ?: null;
        $money = fn ($amount) => formatCompanyCurrency($amount, $invoice->created_by, $currency);
        $methods = $readonly ? [] : $this->enabledMethods($invoice);

        return Inertia::render('pay/show', [
            'invoice' => [
                'number' => $invoice->number,
                'type' => $invoice->type,
                'status' => $invoice->status,
                'issue_date' => $invoice->issue_date?->format('Y-m-d'),
                'due_date' => $invoice->due_date?->format('Y-m-d'),
                'notes' => $invoice->notes,
                'terms' => $invoice->terms,
                'subtotal' => $money($invoice->subtotal),
                'discount' => (float) $invoice->discount > 0 ? $money($invoice->discount) : null,
                'tax_total' => $money($invoice->tax_total),
                'total' => $money($invoice->total),
                'paid_total' => $money($invoice->paid_total),
                'balance' => $money($invoice->balance),
                'balance_raw' => $invoice->balance,
                'items' => $invoice->items->map(fn ($i) => [
                    'description' => $i->description,
                    'qty' => (float) $i->qty,
                    'price' => $money($i->price),
                    'tax_rate' => (float) $i->tax_rate,
                    'line_total' => $money($i->line_total),
                ])->values(),
            ],
            'company' => [
                'name' => $settings['titleText'] ?? ($company->name ?? config('app.name')),
                'address' => $settings['invoice_company_address'] ?? '',
            ],
            'client' => [
                'name' => $invoice->client->name,
                'company' => $invoice->client->company,
            ],
            'methods' => $methods,
            'readonly' => $readonly,
            'token' => $invoice->payment_token,
            'canRespond' => $invoice->type === 'quote' && $invoice->status === 'sent',
        ]);
    }
}
