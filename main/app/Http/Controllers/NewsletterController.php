<?php

namespace App\Http\Controllers;

use App\Models\Newsletter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class NewsletterController extends Controller
{
    public function index()
    {
        if (Auth::user()->type !== 'superadmin') {
            return back()->with('error', __('Permission denied'));
        }

        $newsletters = Newsletter::query()
            ->when(request('search'), function ($q) {
                $search = request('search');
                $q->where('email', 'like', "%{$search}%");
            })
            ->when(
                request('sort'),
                fn ($q) => $q->orderBy(request('sort'), request('direction', 'desc')),
                fn ($q) => $q->orderBy('id', 'desc')
            )
            ->paginate(request('per_page', 10))
            ->withQueryString();

        return Inertia::render('newsletters/index', [
            'newsletters' => $newsletters,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|max:255|unique:newsletters,email',
        ], [
            'email.required' => __('Email address is required.'),
            'email.email' => __('Please enter a valid email address.'),
            'email.unique' => __('This email is already subscribed to our newsletter.'),
        ]);

        Newsletter::create([
            'email' => strtolower(trim($validated['email'])),
        ]);

        return response()->json([
            'success' => true,
            'message' => __('Subscribed! You will receive our latest updates.'),
        ]);
    }

    public function destroy(Newsletter $newsletter)
    {
        if (Auth::user()->type !== 'superadmin') {
            return back()->with('error', __('Permission denied'));
        }

        $newsletter->delete();

        return redirect()->back()->with('success', __('Subscriber deleted successfully'));
    }
}
