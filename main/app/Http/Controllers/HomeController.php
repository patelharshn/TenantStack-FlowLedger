<?php

namespace App\Http\Controllers;

use App\Models\LandingPageSetting;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class HomeController extends Controller
{
    public function landing()
    {
        $plans = [];

        try {
            if (Schema::hasTable('plans')) {
                $plans = Plan::active()
                    ->orderBy('package_price_monthly')
                    ->get([
                        'id',
                        'name',
                        'description',
                        'number_of_users',
                        'free_plan',
                        'package_price_monthly',
                        'package_price_yearly',
                        'storage_limit',
                        'max_projects',
                        'max_tasks',
                        'max_clients',
                        'max_invoices',
                        'trial',
                        'trial_days',
                    ]);
            }
        } catch (\Throwable $e) {
            $plans = [];
        }

        return Inertia::render('welcome', [
            'plans' => $plans,
            'canRegister' => admin_setting('enableRegistration', 'on') === 'on',
            'landingSettings' => LandingPageSetting::getAllSettings(),
        ]);
    }

    public function Dashboard(Request $request)
    {
        if (Auth::user()->type === 'superadmin') {
            return $this->superAdminDashboard();
        }

        return $this->regularDashboard();
    }

    private function superAdminDashboard()
    {
        $userData = User::where('type', '!=', 'superadmin')
            ->selectRaw('MONTH(created_at) as month, COUNT(*) as count')
            ->whereYear('created_at', now()->year)
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->keyBy('month');

        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        $chartData = [];
        for ($i = 1; $i <= now()->month; $i++) {
            $chartData[] = [
                'month' => $months[$i - 1],
                'users' => (int) ($userData[$i]->count ?? 0),
            ];
        }

        $users = User::where('type', '!=', 'superadmin');

        return Inertia::render('SuperAdminDashboard', [
            'stats' => [
                'total_users' => (clone $users)->count(),
                'enabled_users' => (clone $users)->where('is_enable_login', true)->count(),
                'disabled_users' => (clone $users)->where('is_enable_login', false)->count(),
                'total_media' => Media::count(),
            ],
            'year' => now()->year,
            'chartData' => $chartData,
            'recentUsers' => (clone $users)->latest()->limit(6)
                ->get(['id', 'name', 'email', 'type', 'is_enable_login', 'created_at']),
        ]);
    }

    private function regularDashboard()
    {
        $user = Auth::user();
        $company = $user->type === 'company' ? $user : (User::find($user->created_by) ?? $user);

        $plan = $company->active_plan ? Plan::find($company->active_plan) : null;
        $totalUsers = User::where('created_by', $company->id)->count();
        $usedStorageKb = (int) round(Media::where('created_by', $company->id)->sum('size') / 1024);

        $resourceUsage = [];
        foreach ([
            ['key' => 'projects', 'label' => 'Projects', 'table' => 'projects', 'field' => 'max_projects'],
            ['key' => 'tasks', 'label' => 'Tasks', 'table' => 'tasks', 'field' => 'max_tasks'],
            ['key' => 'clients', 'label' => 'Clients', 'table' => 'clients', 'field' => 'max_clients'],
            ['key' => 'invoices', 'label' => 'Invoices', 'table' => 'invoices', 'field' => 'max_invoices'],
        ] as $resource) {
            if (!Schema::hasTable($resource['table'])) {
                continue;
            }

            $query = DB::table($resource['table'])->where('created_by', $company->id);
            if ($resource['table'] === 'invoices' && Schema::hasColumn('invoices', 'type')) {
                $query->where('type', 'invoice');
            }

            $resourceUsage[] = [
                'key' => $resource['key'],
                'label' => $resource['label'],
                'used' => $query->count(),
                'limit' => (int) ($plan?->{$resource['field']} ?? -1),
            ];
        }

        return Inertia::render('dashboard', [
            'resourceUsage' => $resourceUsage,
            'stats' => [
                'total_users' => $totalUsers,
                'active_users' => User::where('created_by', $company->id)->where('is_enable_login', true)->count(),
                'user_limit' => (int) ($company->total_user ?? $plan?->number_of_users ?? 0),
                'storage_used' => $usedStorageKb,
                'storage_limit' => (int) ($company->storage_limit ?? $plan?->storage_limit ?? 0),
            ],
            'currentPlan' => $plan ? [
                'id' => $plan->id,
                'name' => $plan->name,
                'free_plan' => (bool) $plan->free_plan,
                'expire_date' => $company->plan_expire_date,
                'is_trial' => (int) $company->is_trial_done === 2,
            ] : null,
            'recentUsers' => User::where('created_by', $company->id)->latest()->limit(6)
                ->get(['id', 'name', 'email', 'is_enable_login', 'created_at']),
        ]);
    }
}
