<?php

namespace App\Http\Middleware;

use App\Models\Plan;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Compulsory plan purchase: a company (and every user of that company) must have
 * an active, non-expired plan, otherwise they are sent to the plans page.
 */
class EnsureActivePlan
{
    /** Routes that must stay reachable so the plan can be purchased. */
    private const ALLOWED_ROUTES = [
        'plans.*',
        'payment.*',
        'paypal.*',
        'stripe.*',
        'bank-transfer.*',
        'profile.*',
        'user.theme-mode',
        'languages.change',
        'users.leave-impersonation',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || $user->type === 'superadmin' || $request->session()->has('impersonator_id')) {
            return $next($request);
        }

        if ($request->routeIs(...self::ALLOWED_ROUTES)) {
            return $next($request);
        }

        $company = $user->type === 'company' ? $user : User::find($user->created_by);

        if (!$company || !$this->hasActivePlan($company)) {
            return redirect()->route('plans.index')
                ->with('error', __('Please purchase a plan to continue.'));
        }

        return $next($request);
    }

    private function hasActivePlan(User $company): bool
    {
        if (empty($company->active_plan) || !Plan::whereKey($company->active_plan)->exists()) {
            return false;
        }

        // No expiry date means a lifetime (free) plan.
        return empty($company->plan_expire_date)
            || \Carbon\Carbon::parse($company->plan_expire_date)->endOfDay()->isFuture();
    }
}
