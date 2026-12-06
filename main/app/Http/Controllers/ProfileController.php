<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response|RedirectResponse
    {
        if(Auth::user()->can('manage-profile')){
            return Inertia::render('profile/edit', [
                'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
                'status' => session('status'),
            ]);
        }else{
            return redirect()->back()->with('error', __('Permission denied'));
        }
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        if(Auth::user()->can('edit-profile')){
            $user = $request->user();
            $validated = $request->validated();

            if (isset($validated['avatar']) && $validated['avatar']) {
                $validated['avatar'] = basename($validated['avatar']);
            }

            $user->fill($validated);

            if ($user->isDirty('email')) {
                $user->email_verified_at = null;
            }

            $user->save();

            return Redirect::route('profile.edit')->with('success', __('Profile updated successfully.'));
        }
        else{
            return Redirect::route('profile.edit')->with('error', __('Permission denied'));
        }
    }

    public function updateThemeMode(Request $request)
    {
        $request->validate(['theme_mode' => 'required|in:light,dark,system']);
        $user = $request->user();
        $user->update(['theme_mode' => $request->theme_mode]);

        if (in_array($user->type, ['superadmin', 'company'])) {
            Cache::forget('company_user_theme');
            Cache::forget('admin_settings');
            Cache::forget('admin_settings_public');
        }

        return redirect()->back();
    }

    public function updateLang(Request $request)
    {
        $request->validate(['lang' => 'required|string|max:10']);
        $request->user()->update(['lang' => $request->lang]);
        return redirect()->back();
    }
}
