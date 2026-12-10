<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\Tax;
use App\Http\Requests\StoreItemRequest;
use App\Http\Requests\UpdateItemRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ItemController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-items')){
            $items = Item::with('tax:id,name,rate')
                ->select('id', 'name', 'description', 'unit_price', 'tax_id', 'unit', 'created_at')
                ->where('created_by', creatorId())
                ->when(request('name'), fn($q) => $q->where('name', 'like', '%' . request('name') . '%'))
                ->when(request('tax_id'), fn($q) => $q->where('tax_id', request('tax_id')))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            $taxes = Tax::select('id', 'name', 'rate')->where('created_by', creatorId())->orderBy('name')->get();

            return Inertia::render('items/index', [
                'items' => $items,
                'taxes' => $taxes,
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreItemRequest $request)
    {
        if(Auth::user()->can('create-items')){
            $validated = $request->validated();

            $item = new Item();
            $item->name = $validated['name'] ?? '';
            $item->description = $validated['description'] ?? null;
            $item->unit_price = $validated['unit_price'] ?? 0;
            $item->tax_id = $validated['tax_id'] ?? null;
            $item->unit = $validated['unit'] ?? null;
            $item->creator_id = Auth::id();
            $item->created_by = creatorId();
            $item->save();

            return redirect()->route('items.index')->with('success', __('The item has been created successfully.'));
        }
        else{
            return redirect()->route('items.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateItemRequest $request, Item $item)
    {
        if(Auth::user()->can('edit-items') && $item->created_by == creatorId()){
            $validated = $request->validated();

            $item->name = $validated['name'] ?? '';
            $item->description = $validated['description'] ?? null;
            $item->unit_price = $validated['unit_price'] ?? 0;
            $item->tax_id = $validated['tax_id'] ?? null;
            $item->unit = $validated['unit'] ?? null;
            $item->save();

            return back()->with('success', __('The item details are updated successfully.'));
        }
        else{
            return redirect()->route('items.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Item $item)
    {
        if(Auth::user()->can('delete-items') && $item->created_by == creatorId()){
            if ($item->invoiceItems()->exists()) {
                return redirect()->route('items.index')->with('error', __('This item is used in invoices or quotes and cannot be deleted.'));
            }

            $item->delete();

            return redirect()->route('items.index')->with('success', __('The item has been deleted.'));
        }
        else{
            return redirect()->route('items.index')->with('error', __('Permission denied'));
        }
    }
}
