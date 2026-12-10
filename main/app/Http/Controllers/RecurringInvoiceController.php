<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Item;
use App\Models\RecurringInvoice;
use App\Models\Tax;
use App\Http\Requests\StoreRecurringInvoiceRequest;
use App\Http\Requests\UpdateRecurringInvoiceRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class RecurringInvoiceController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-recurring-invoices')){
            $recurringInvoices = RecurringInvoice::with('client:id,name,company')
                ->select('id', 'client_id', 'template_data', 'frequency', 'next_run_date', 'end_date', 'auto_send', 'status', 'last_run_at', 'created_at')
                ->withCount('invoices')
                ->where('created_by', creatorId())
                ->when(request('client_id'), fn($q) => $q->where('client_id', request('client_id')))
                ->when(request('frequency'), fn($q) => $q->where('frequency', request('frequency')))
                ->when(request('status'), fn($q) => $q->where('status', request('status')))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            return Inertia::render('recurring-invoices/index', [
                'recurringInvoices' => $recurringInvoices,
                'clients' => Client::select('id', 'name', 'company', 'currency')->where('created_by', creatorId())->where('status', true)->orderBy('name')->get(),
                'items' => Item::select('id', 'name', 'description', 'unit_price', 'tax_id', 'unit')->where('created_by', creatorId())->orderBy('name')->get(),
                'taxes' => Tax::select('id', 'name', 'rate')->where('created_by', creatorId())->orderBy('name')->get(),
                'defaults' => [
                    'due_days' => (int) (company_setting('invoice_default_due_days') ?: 30),
                    'terms' => company_setting('invoice_default_terms'),
                    'tax_id' => company_setting('invoice_default_tax') ?: null,
                ],
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreRecurringInvoiceRequest $request)
    {
        if(Auth::user()->can('create-recurring-invoices')){
            $validated = $request->validated();

            $recurring = new RecurringInvoice();
            $recurring->client_id = $validated['client_id'];
            $recurring->template_data = $this->templateData($validated);
            $recurring->frequency = $validated['frequency'];
            $recurring->next_run_date = $validated['next_run_date'];
            $recurring->end_date = $validated['end_date'] ?? null;
            $recurring->auto_send = $request->boolean('auto_send', false);
            $recurring->status = $validated['status'] ?? 'active';
            $recurring->creator_id = Auth::id();
            $recurring->created_by = creatorId();
            $recurring->save();

            return redirect()->route('recurring-invoices.index')->with('success', __('The recurring invoice has been created successfully.'));
        }
        else{
            return redirect()->route('recurring-invoices.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateRecurringInvoiceRequest $request, RecurringInvoice $recurringInvoice)
    {
        if(Auth::user()->can('edit-recurring-invoices') && $recurringInvoice->created_by == creatorId()){
            $validated = $request->validated();

            $recurringInvoice->client_id = $validated['client_id'];
            $recurringInvoice->template_data = $this->templateData($validated);
            $recurringInvoice->frequency = $validated['frequency'];
            $recurringInvoice->next_run_date = $validated['next_run_date'];
            $recurringInvoice->end_date = $validated['end_date'] ?? null;
            $recurringInvoice->auto_send = $request->boolean('auto_send', false);
            $recurringInvoice->status = $validated['status'] ?? $recurringInvoice->status;
            $recurringInvoice->save();

            return back()->with('success', __('The recurring invoice details are updated successfully.'));
        }
        else{
            return redirect()->route('recurring-invoices.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(RecurringInvoice $recurringInvoice)
    {
        if(Auth::user()->can('delete-recurring-invoices') && $recurringInvoice->created_by == creatorId()){
            $recurringInvoice->delete();

            return redirect()->route('recurring-invoices.index')->with('success', __('The recurring invoice has been deleted.'));
        }
        else{
            return redirect()->route('recurring-invoices.index')->with('error', __('Permission denied'));
        }
    }

    public function toggleStatus(RecurringInvoice $recurringInvoice)
    {
        if(Auth::user()->can('edit-recurring-invoices') && $recurringInvoice->created_by == creatorId()){
            if ($recurringInvoice->status === 'completed') {
                return back()->with('error', __('A completed schedule cannot be resumed. Edit the end date first.'));
            }

            $recurringInvoice->status = $recurringInvoice->status === 'active' ? 'paused' : 'active';
            $recurringInvoice->save();

            return back()->with('success', __('The recurring invoice status has been updated.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    private function templateData(array $validated): array
    {
        return [
            'due_days' => (int) ($validated['due_days'] ?? 0),
            'notes' => $validated['notes'] ?? null,
            'terms' => $validated['terms'] ?? null,
            'discount_type' => $validated['discount_type'] ?? 'fixed',
            'discount_value' => (float) ($validated['discount_value'] ?? 0),
            'items' => array_map(fn($i) => [
                'item_id' => $i['item_id'] ?? null,
                'description' => $i['description'],
                'qty' => (float) $i['qty'],
                'price' => (float) $i['price'],
                'tax_id' => $i['tax_id'] ?? null,
            ], $validated['items']),
        ];
    }
}
