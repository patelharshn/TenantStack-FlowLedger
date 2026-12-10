<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Item;
use App\Models\Tax;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use App\Http\Requests\RecordPaymentRequest;
use App\Services\InvoicePdfService;
use App\Services\InvoiceService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class InvoiceController extends Controller
{
    /** Document type handled by the controller (QuoteController overrides it). */
    protected string $type = 'invoice';

    /** Permission / route / page group name. */
    protected string $plural = 'invoices';

    public function index()
    {
        if(Auth::user()->can('manage-' . $this->plural)){
            $invoices = $this->scopedQuery()
                ->with('client:id,name,company,currency')
                ->select('id', 'number', 'type', 'client_id', 'issue_date', 'due_date', 'status', 'subtotal', 'discount', 'tax_total', 'total', 'paid_total', 'created_at')
                ->when(request('number'), fn($q) => $q->where(function($query) {
                    $query->where('number', 'like', '%' . request('number') . '%')
                        ->orWhereHas('client', fn($c) => $c->where('name', 'like', '%' . request('number') . '%'));
                }))
                ->when(request('client_id'), fn($q) => $q->where('client_id', request('client_id')))
                ->when(request('status'), fn($q) => $q->where('status', request('status')))
                ->when(request('date_from'), fn($q) => $q->whereDate('issue_date', '>=', request('date_from')))
                ->when(request('date_to'), fn($q) => $q->whereDate('issue_date', '<=', request('date_to')))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            return Inertia::render($this->plural . '/index', [
                'invoices' => $invoices,
                'clients' => Client::select('id', 'name')->where('created_by', creatorId())->orderBy('name')->get(),
                'type' => $this->type,
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function create()
    {
        if(Auth::user()->can('create-' . $this->plural)){
            return Inertia::render($this->plural . '/create', array_merge($this->formData(), [
                'type' => $this->type,
            ]));
        }
        else{
            return redirect()->route($this->plural . '.index')->with('error', __('Permission denied'));
        }
    }

    public function store(StoreInvoiceRequest $request)
    {
        if(Auth::user()->can('create-' . $this->plural)){
            if ($this->type === 'invoice') {
                $limit = canCreateResource('invoices', 'max_invoices');
                if (!$limit['can_create']) {
                    return redirect()->route($this->plural . '.index')->with('error', $limit['message']);
                }
            }

            $validated = $request->validated();
            $validated['type'] = $this->type;

            $invoice = InvoiceService::save(null, $validated, $validated['items'], creatorId(), Auth::id());

            return redirect()->route($this->plural . '.show', $invoice->id)->with('success', __('The :type has been created successfully.', ['type' => $this->label()]));
        }
        else{
            return redirect()->route($this->plural . '.index')->with('error', __('Permission denied'));
        }
    }

    public function show(Invoice $invoice)
    {
        if(Auth::user()->can('view-' . $this->plural) && $this->canAccess($invoice)){
            $invoice->load(['client', 'items.tax:id,name', 'payments' => fn($q) => $q->where('status', 'completed')->latest('paid_at'), 'convertedFrom:id,number,type']);

            return Inertia::render($this->plural . '/show', [
                'invoice' => $invoice,
                'type' => $this->type,
                'paymentLink' => route('invoice.public', $invoice->payment_token),
                'pdfAvailable' => InvoicePdfService::isPdfAvailable(),
                'convertedTo' => Invoice::select('id', 'number')->where('converted_from', $invoice->id)->where('created_by', creatorId())->first(),
            ]);
        }
        else{
            return redirect()->route($this->plural . '.index')->with('error', __('Permission denied'));
        }
    }

    public function edit(Invoice $invoice)
    {
        if(Auth::user()->can('edit-' . $this->plural) && $this->canAccess($invoice)){
            if ($invoice->isLocked()) {
                return redirect()->route($this->plural . '.show', $invoice->id)->with('error', $this->lockedMessage());
            }

            $invoice->load('items');

            return Inertia::render($this->plural . '/edit', array_merge($this->formData(), [
                'invoice' => $invoice,
                'type' => $this->type,
            ]));
        }
        else{
            return redirect()->route($this->plural . '.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateInvoiceRequest $request, Invoice $invoice)
    {
        if(Auth::user()->can('edit-' . $this->plural) && $this->canAccess($invoice)){
            if ($invoice->isLocked()) {
                return redirect()->route($this->plural . '.show', $invoice->id)->with('error', $this->lockedMessage());
            }

            $validated = $request->validated();

            InvoiceService::save($invoice, $validated, $validated['items'], $invoice->created_by);

            return redirect()->route($this->plural . '.show', $invoice->id)->with('success', __('The :type details are updated successfully.', ['type' => $this->label()]));
        }
        else{
            return redirect()->route($this->plural . '.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Invoice $invoice)
    {
        if(Auth::user()->can('delete-' . $this->plural) && $this->canAccess($invoice)){
            $deletable = $this->type === 'invoice'
                ? in_array($invoice->status, ['draft', 'cancelled']) && !$invoice->payments()->exists()
                : in_array($invoice->status, ['draft', 'declined', 'expired']);

            if (!$deletable) {
                return redirect()->route($this->plural . '.index')->with('error', __('Only draft or closed documents can be deleted. Sent documents must be cancelled first.'));
            }

            $invoice->delete();

            return redirect()->route($this->plural . '.index')->with('success', __('The :type has been deleted.', ['type' => $this->label()]));
        }
        else{
            return redirect()->route($this->plural . '.index')->with('error', __('Permission denied'));
        }
    }

    public function send(Invoice $invoice)
    {
        if(Auth::user()->can('send-' . $this->plural) && $this->canAccess($invoice)){
            if (in_array($invoice->status, ['paid', 'cancelled', 'accepted', 'declined', 'expired'])) {
                return back()->with('error', __('This :type can no longer be sent.', ['type' => $this->label()]));
            }

            $result = InvoiceService::sendEmail($invoice, 'Invoice Sent');

            if (!$result['is_success']) {
                return back()->with('error', $result['error']);
            }

            if ($invoice->status === 'draft') {
                $invoice->status = 'sent';
            }
            $invoice->sent_at = now();
            $invoice->save();

            return back()->with('success', __('The :type has been sent successfully.', ['type' => $this->label()]));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function markSent(Invoice $invoice)
    {
        if(Auth::user()->can('send-' . $this->plural) && $this->canAccess($invoice)){
            if ($invoice->status !== 'draft') {
                return back()->with('error', __('Only draft documents can be marked as sent.'));
            }

            $invoice->status = 'sent';
            $invoice->sent_at = now();
            $invoice->save();

            return back()->with('success', __('The :type has been marked as sent.', ['type' => $this->label()]));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function duplicate(Invoice $invoice)
    {
        if(Auth::user()->can('create-' . $this->plural) && $this->canAccess($invoice)){
            if ($this->type === 'invoice') {
                $limit = canCreateResource('invoices', 'max_invoices');
                if (!$limit['can_create']) {
                    return back()->with('error', $limit['message']);
                }
            }

            $invoice->load('items');
            $dueDays = $invoice->due_date ? Carbon::parse($invoice->issue_date)->diffInDays($invoice->due_date) : null;

            $copy = InvoiceService::save(null, [
                'type' => $this->type,
                'client_id' => $invoice->client_id,
                'issue_date' => now()->toDateString(),
                'due_date' => $dueDays !== null ? now()->addDays($dueDays)->toDateString() : null,
                'notes' => $invoice->notes,
                'terms' => $invoice->terms,
                'discount_type' => $invoice->discount_type,
                'discount_value' => $invoice->discount_value,
            ], $invoice->items->map(fn($i) => [
                'item_id' => $i->item_id,
                'description' => $i->description,
                'qty' => $i->qty,
                'price' => $i->price,
                'tax_id' => $i->tax_id,
            ])->all(), creatorId(), Auth::id());

            return redirect()->route($this->plural . '.show', $copy->id)->with('success', __('The :type has been duplicated successfully.', ['type' => $this->label()]));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function download(Invoice $invoice)
    {
        if(Auth::user()->can('download-' . $this->plural) && $this->canAccess($invoice)){
            return InvoicePdfService::download($invoice);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function convert(Invoice $invoice)
    {
        if(Auth::user()->can('convert-quotes') && Auth::user()->can('create-invoices') && $this->canAccess($invoice)){
            if ($invoice->type !== 'quote') {
                return back()->with('error', __('Only quotes can be converted to invoices.'));
            }
            if ($invoice->status !== 'accepted') {
                return back()->with('error', __('Only accepted quotes can be converted to invoices.'));
            }
            if (Invoice::where('converted_from', $invoice->id)->exists()) {
                return back()->with('error', __('This quote has already been converted to an invoice.'));
            }

            $limit = canCreateResource('invoices', 'max_invoices');
            if (!$limit['can_create']) {
                return back()->with('error', $limit['message']);
            }

            $invoice->load('items');
            $dueDays = (int) (company_setting('invoice_default_due_days') ?: 30);

            $new = InvoiceService::save(null, [
                'type' => 'invoice',
                'client_id' => $invoice->client_id,
                'issue_date' => now()->toDateString(),
                'due_date' => now()->addDays($dueDays)->toDateString(),
                'notes' => $invoice->notes,
                'terms' => $invoice->terms ?: company_setting('invoice_default_terms'),
                'discount_type' => $invoice->discount_type,
                'discount_value' => $invoice->discount_value,
                'converted_from' => $invoice->id,
            ], $invoice->items->map(fn($i) => [
                'item_id' => $i->item_id,
                'description' => $i->description,
                'qty' => $i->qty,
                'price' => $i->price,
                'tax_id' => $i->tax_id,
            ])->all(), creatorId(), Auth::id());

            return redirect()->route('invoices.show', $new->id)->with('success', __('The quote has been converted to an invoice.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function recordPayment(RecordPaymentRequest $request, Invoice $invoice)
    {
        if(Auth::user()->can('record-payments') && $this->canAccess($invoice)){
            $validated = $request->validated();

            try {
                $payment = InvoiceService::recordPayment($invoice, [
                    'method' => $validated['method'],
                    'amount' => $validated['amount'],
                    'paid_at' => $validated['paid_at'] ?? now(),
                    'reference' => $validated['reference'] ?? null,
                ], Auth::id());
            } catch (\InvalidArgumentException $e) {
                return back()->with('error', $e->getMessage());
            }

            $invoice->refresh();
            InvoiceService::notifyPaymentReceived($invoice, $payment->amount);

            return back()->with('success', __('The payment has been recorded successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function cancel(Invoice $invoice)
    {
        if(Auth::user()->can('edit-' . $this->plural) && $this->canAccess($invoice)){
            if ($invoice->type !== 'invoice') {
                return back()->with('error', __('Quotes cannot be cancelled. Mark them as declined instead.'));
            }
            if (!in_array($invoice->status, ['draft', 'sent', 'partial', 'overdue'])) {
                return back()->with('error', __('This invoice can no longer be cancelled.'));
            }
            if ((float) $invoice->paid_total > 0) {
                return back()->with('error', __('An invoice with payments cannot be cancelled.'));
            }

            $invoice->status = 'cancelled';
            $invoice->save();

            return back()->with('success', __('The invoice has been cancelled.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function updateStatus(Request $request, Invoice $invoice)
    {
        if(Auth::user()->can('edit-' . $this->plural) && $this->canAccess($invoice)){
            $request->validate([
                'status' => 'required|in:accepted,declined,expired',
            ], [
                'status.required' => __('Status is required.'),
                'status.in' => __('Status must be accepted, declined or expired.'),
            ]);

            if ($invoice->type !== 'quote') {
                return back()->with('error', __('Only quotes can be accepted or declined.'));
            }
            if ($invoice->status !== 'sent') {
                return back()->with('error', __('Only sent quotes can be accepted, declined or expired.'));
            }

            $invoice->status = $request->input('status');
            $invoice->save();

            return back()->with('success', __('The quote status has been updated.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    /**
     * Tenant scope with manage-any / manage-own visibility.
     */
    protected function scopedQuery()
    {
        $user = Auth::user();

        return Invoice::query()
            ->where('type', $this->type)
            ->where(function($q) use ($user) {
                if($user->can('manage-any-' . $this->plural)) {
                    $q->where('created_by', creatorId());
                } elseif($user->can('manage-own-' . $this->plural)) {
                    $q->where('created_by', creatorId())->where('creator_id', Auth::id());
                } else {
                    $q->whereRaw('1 = 0');
                }
            });
    }

    /**
     * Ownership check for a route bound document.
     */
    protected function canAccess(Invoice $invoice): bool
    {
        if ($invoice->type !== $this->type || $invoice->created_by != creatorId()) {
            return false;
        }

        if (Auth::user()->can('manage-any-' . $this->plural)) {
            return true;
        }

        return Auth::user()->can('manage-own-' . $this->plural) && $invoice->creator_id == Auth::id();
    }

    protected function label(): string
    {
        return $this->type === 'quote' ? __('quote') : __('invoice');
    }

    protected function lockedMessage(): string
    {
        return $this->type === 'quote'
            ? __('Sent quotes are locked and cannot be edited.')
            : __('Sent and paid invoices are locked. You can only cancel them or record a payment.');
    }

    /**
     * Lists and defaults used by the create and edit pages.
     */
    protected function formData(): array
    {
        $dueDays = (int) (company_setting('invoice_default_due_days') ?: 30);

        return [
            'clients' => Client::select('id', 'name', 'company', 'currency')->where('created_by', creatorId())->where('status', true)->orderBy('name')->get(),
            'items' => Item::select('id', 'name', 'description', 'unit_price', 'tax_id', 'unit')->where('created_by', creatorId())->orderBy('name')->get(),
            'taxes' => Tax::select('id', 'name', 'rate')->where('created_by', creatorId())->orderBy('name')->get(),
            'defaults' => [
                'due_days' => $dueDays,
                'terms' => company_setting('invoice_default_terms'),
                'tax_id' => company_setting('invoice_default_tax') ?: null,
            ],
        ];
    }
}
