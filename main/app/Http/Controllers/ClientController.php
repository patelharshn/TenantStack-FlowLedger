<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Http\Requests\StoreClientRequest;
use App\Http\Requests\UpdateClientRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ClientController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-clients')){
            $clients = Client::select('id', 'name', 'company', 'email', 'phone', 'address', 'tax_no', 'currency', 'notes', 'status', 'created_at')
                ->withCount('invoices')
                ->where('created_by', creatorId())
                ->when(request('name'), fn($q) => $q->where(function($query) {
                    $query->where('name', 'like', '%' . request('name') . '%')
                        ->orWhere('company', 'like', '%' . request('name') . '%');
                }))
                ->when(request('email'), fn($q) => $q->where('email', 'like', '%' . request('email') . '%'))
                ->when(request('status') !== null, fn($q) => $q->where('status', request('status')))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            return Inertia::render('clients/index', [
                'clients' => $clients,
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreClientRequest $request)
    {
        if(Auth::user()->can('create-clients')){
            $limit = canCreateResource('clients', 'max_clients');
            if (!$limit['can_create']) {
                return redirect()->route('clients.index')->with('error', $limit['message']);
            }

            $validated = $request->validated();

            $client = new Client();
            $client->name = $validated['name'] ?? '';
            $client->company = $validated['company'] ?? null;
            $client->email = $validated['email'] ?? null;
            $client->phone = $validated['phone'] ?? null;
            $client->address = $validated['address'] ?? null;
            $client->tax_no = $validated['tax_no'] ?? null;
            $client->currency = $validated['currency'] ?? null;
            $client->notes = $validated['notes'] ?? null;
            $client->status = $request->boolean('status', true);
            $client->creator_id = Auth::id();
            $client->created_by = creatorId();
            $client->save();

            return redirect()->route('clients.index')->with('success', __('The client has been created successfully.'));
        }
        else{
            return redirect()->route('clients.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateClientRequest $request, Client $client)
    {
        if(Auth::user()->can('edit-clients') && $client->created_by == creatorId()){
            $validated = $request->validated();

            $client->name = $validated['name'] ?? '';
            $client->company = $validated['company'] ?? null;
            $client->email = $validated['email'] ?? null;
            $client->phone = $validated['phone'] ?? null;
            $client->address = $validated['address'] ?? null;
            $client->tax_no = $validated['tax_no'] ?? null;
            $client->currency = $validated['currency'] ?? null;
            $client->notes = $validated['notes'] ?? null;
            $client->status = $request->boolean('status', true);
            $client->save();

            return back()->with('success', __('The client details are updated successfully.'));
        }
        else{
            return redirect()->route('clients.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Client $client)
    {
        if(Auth::user()->can('delete-clients') && $client->created_by == creatorId()){
            if ($client->invoices()->exists()) {
                return redirect()->route('clients.index')->with('error', __('This client has invoices or quotes and cannot be deleted. Mark the client as inactive instead.'));
            }

            $client->delete();

            return redirect()->route('clients.index')->with('success', __('The client has been deleted.'));
        }
        else{
            return redirect()->route('clients.index')->with('error', __('Permission denied'));
        }
    }
}
