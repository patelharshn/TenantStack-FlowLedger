<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Logs out an already signed-in user as soon as their account (or the company
 * they belong to) is disabled, so a disabled account cannot keep browsing.
 */
class EnsureAccountEnabled
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || $user->type === 'superadmin' || $request->session()->has('impersonator_id')) {
            return $next($request);
        }

        $company = $user->type === 'company' ? $user : User::find($user->created_by);

        if (!$user->is_enable_login || ($company && !$company->is_enable_login)) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')
                ->with('error', __('Your account is disabled. Please contact the administrator.'));
        }

        return $next($request);
    }
}
