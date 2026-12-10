<?php

namespace App\Http\Controllers;

use App\Models\Tax;
use App\Http\Requests\StoreTaxRequest;
use App\Http\Requests\UpdateTaxRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TaxController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-taxes')){
            $taxes = Tax::select('id', 'name', 'rate', 'type', 'is_default', 'created_at')
                ->where('created_by', creatorId())
                ->when(request('name'), fn($q) => $q->where('name', 'like', '%' . request('name') . '%'))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            return Inertia::render('taxes/index', [
                'taxes' => $taxes,
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreTaxRequest $request)
    {
        if(Auth::user()->can('create-taxes')){
            $validated = $request->validated();
            $isDefault = $request->boolean('is_default', false);

            if ($isDefault) {
                Tax::where('created_by', creatorId())->update(['is_default' => false]);
            }

            $tax = new Tax();
            $tax->name = $validated['name'] ?? '';
            $tax->rate = $validated['rate'] ?? 0;
            $tax->type = 'percent';
            $tax->is_default = $isDefault;
            $tax->creator_id = Auth::id();
            $tax->created_by = creatorId();
            $tax->save();

            if ($isDefault) {
                setSetting('invoice_default_tax', $tax->id);
            }

            return redirect()->route('taxes.index')->with('success', __('The tax has been created successfully.'));
        }
        else{
            return redirect()->route('taxes.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateTaxRequest $request, Tax $tax)
    {
        if(Auth::user()->can('edit-taxes') && $tax->created_by == creatorId()){
            $validated = $request->validated();
            $isDefault = $request->boolean('is_default', false);

            if ($isDefault) {
                Tax::where('created_by', creatorId())->where('id', '!=', $tax->id)->update(['is_default' => false]);
            }

            $tax->name = $validated['name'] ?? '';
            $tax->rate = $validated['rate'] ?? 0;
            $tax->is_default = $isDefault;
            $tax->save();

            if ($isDefault) {
                setSetting('invoice_default_tax', $tax->id);
            }

            return back()->with('success', __('The tax details are updated successfully.'));
        }
        else{
            return redirect()->route('taxes.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Tax $tax)
    {
        if(Auth::user()->can('delete-taxes') && $tax->created_by == creatorId()){
            if ($tax->items()->exists() || $tax->invoiceItems()->exists()) {
                return redirect()->route('taxes.index')->with('error', __('This tax is in use by items or invoices and cannot be deleted.'));
            }

            if ((string) company_setting('invoice_default_tax') === (string) $tax->id) {
                setSetting('invoice_default_tax', '');
            }

            $tax->delete();

            return redirect()->route('taxes.index')->with('success', __('The tax has been deleted.'));
        }
        else{
            return redirect()->route('taxes.index')->with('error', __('Permission denied'));
        }
    }
}
