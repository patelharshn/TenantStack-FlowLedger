<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ContactController extends Controller
{
    public function index()
    {
        if (Auth::user()->type !== 'superadmin') {
            return back()->with('error', __('Permission denied'));
        }

        $contacts = Contact::query()
            ->when(request('search'), function ($q) {
                $search = request('search');
                $q->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%")
                          ->orWhere('subject', 'like', "%{$search}%")
                          ->orWhere('message', 'like', "%{$search}%");
                });
            })
            ->when(
                request('sort'),
                fn ($q) => $q->orderBy(request('sort'), request('direction', 'desc')),
                fn ($q) => $q->orderBy('id', 'desc')
            )
            ->paginate(request('per_page', 10))
            ->withQueryString();

        return Inertia::render('contacts/index', [
            'contacts' => $contacts,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        Contact::create($validated);

        return response()->json([
            'success' => true,
            'message' => __('Thank you for reaching out! Our team will get back to you shortly.'),
        ]);
    }

    public function destroy(Contact $contact)
    {
        if (Auth::user()->type !== 'superadmin') {
            return back()->with('error', __('Permission denied'));
        }

        $contact->delete();

        return redirect()->back()->with('success', __('Contact message deleted successfully'));
    }
}
