<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use App\Http\Requests\ApplyCouponRequest;
use App\Http\Requests\StorePlanRequest;
use App\Http\Requests\UpdatePlanRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PlanController extends Controller
{
    public function index()
    {
        // Company staff are redirected here when the company has no active plan,
        // so they may view the list (but cannot purchase).
        $isCompanyStaff = !in_array(Auth::user()->type, ['superadmin', 'company']);

        if (Auth::user()->can('manage-plans') || $isCompanyStaff) {
            $user = Auth::user();

            $plans = Plan::query()
                ->when(!$user->can('manage-any-plans'), function ($query) {
                    $query->where('status', true);
                })
                ->with('creator')
                ->withCount(['orders' => function ($query) {
                    $query->where('payment_status', 'succeeded');
                }])
                ->latest()
                ->get();

            $userTrialInfo = null;
            if (!$user->can('manage-any-plans')) {
                $userTrialInfo = [
                    'is_trial_done' => $user->is_trial_done ?? 0,
                ];
            }

            $adminSettings = getAdminAllSetting();

            return Inertia::render('plans/index', [
                'plans' => $plans,
                'canCreate' => ($user->can('create-plans') && $user->hasRole('superadmin')),
                'canSubscribe' => !$isCompanyStaff,
                'bankTransferEnabled' => $adminSettings['bankTransferEnabled'] ?? false,
                'bankTransferInstructions' => $adminSettings['instructions'] ?? '',
                'userTrialInfo' => $userTrialInfo,
            ]);
        } else {
            return back()->with('error', __('Permission denied'));
        }
    }

    public function create()
    {
        if (Auth::user()->can('create-plans') && Auth::user()->hasRole('superadmin')) {
            return Inertia::render('plans/create');
        } else {
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StorePlanRequest $request)
    {
        if (Auth::user()->can('create-plans') && Auth::user()->hasRole('superadmin')) {
            $validated = $request->validated();
            $plan = new Plan();
            $plan->name = $validated['name'];
            $plan->description = $validated['description'] ?? null;
            $plan->number_of_users = $validated['number_of_users'];
            $plan->storage_limit = $validated['storage_limit'] * 1024 * 1024;
            $plan->max_projects = $validated['max_projects'] ?? -1;
            $plan->max_tasks = $validated['max_tasks'] ?? -1;
            $plan->max_clients = $validated['max_clients'] ?? -1;
            $plan->max_invoices = $validated['max_invoices'] ?? -1;
            $plan->status = $request->boolean('status', true);
            $plan->free_plan = $request->boolean('free_plan', false);
            $plan->package_price_yearly = $validated['package_price_yearly'];
            $plan->package_price_monthly = $validated['package_price_monthly'];
            $plan->trial = $request->boolean('trial', false);
            $plan->trial_days = $validated['trial_days'] ?? 0;
            $plan->created_by = creatorId();
            $plan->save();

            return redirect()->route('plans.index')
                ->with('success', __('The plan has been created successfully.'));
        } else {
            return redirect()->route('plans.index')->with('error', __('Permission denied'));
        }
    }

    public function show(Plan $plan)
    {
        return redirect()->back();
    }

    public function edit(Plan $plan)
    {
        if (Auth::user()->can('edit-plans') && Auth::user()->hasRole('superadmin')) {
            // Convert storage_limit from KB to GB for display
            $planData = $plan->toArray();
            $planData['storage_limit'] = $plan->storage_limit ? round($plan->storage_limit / (1024 * 1024)) : 0;

            return Inertia::render('plans/edit', [
                'plan' => $planData,
            ]);
        } else {
            return back()->with('error', __('Permission denied'));
        }
    }

    public function update(UpdatePlanRequest $request, Plan $plan)
    {
        if (Auth::user()->can('edit-plans') && Auth::user()->hasRole('superadmin')) {
            $validated = $request->validated();

            $plan->name = $validated['name'];
            $plan->description = $validated['description'] ?? null;
            $plan->number_of_users = $validated['number_of_users'];
            $plan->storage_limit = $validated['storage_limit'] * 1024 * 1024;
            $plan->max_projects = $validated['max_projects'] ?? -1;
            $plan->max_tasks = $validated['max_tasks'] ?? -1;
            $plan->max_clients = $validated['max_clients'] ?? -1;
            $plan->max_invoices = $validated['max_invoices'] ?? -1;
            $plan->status = $request->boolean('status', true);
            $plan->free_plan = $request->boolean('free_plan', false);
            $plan->package_price_yearly = $validated['package_price_yearly'];
            $plan->package_price_monthly = $validated['package_price_monthly'];
            $plan->trial = $request->boolean('trial', false);
            $plan->trial_days = $validated['trial_days'] ?? 0;
            $plan->save();

            return redirect()->route('plans.index')->with('success', __('The plan details are updated successfully.'));
        } else {
            return redirect()->route('plans.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Plan $plan)
    {
        if (Auth::user()->can('delete-plans') && Auth::user()->hasRole('superadmin')) {
            $userPlan = User::where('active_plan', $plan->id)->first();
            if ($userPlan != null) {
                return redirect()->back()->with('error', __('The company has subscribed to this plan, so it cannot be deleted.'));
            }

            $plan->delete();
            return redirect()->route('plans.index')
                ->with('success', __('The plan has been deleted.'));
        } else {
            return redirect()->route('plans.index')->with('error', __('Permission denied'));
        }
    }

    public function applyCoupon(ApplyCouponRequest $request)
    {
        $validated = $request->validated();

        $result = applyCouponDiscount($validated['coupon_code'], $validated['total_amount'], Auth::id());
        if (!$result['valid']) {
            return response()->json([
                'success' => false,
                'message' => $result['message'],
            ]);
        }

        return response()->json([
            'success' => true,
            'discount_amount' => $result['discount_amount'],
            'final_amount' => $result['final_amount'],
            'coupon' => [
                'code' => $result['coupon']->code,
                'name' => $result['coupon']->name,
                'type' => $result['coupon']->type,
                'discount' => $result['coupon']->discount,
            ],
        ]);
    }

    public function subscribe(Plan $plan)
    {
        if (Auth::user()->can('view-plans')) {
            if (!$plan->status) {
                return redirect()->route('plans.index')->with('error', __('Plan not found.'));
            }

            $adminSettings = getAdminAllSetting();

            return Inertia::render('plans/subscribe', [
                'plan' => $plan,
                'bankTransferEnabled' => $adminSettings['bankTransferEnabled'] ?? false,
                'bankTransferInstructions' => $adminSettings['instructions'] ?? '',
                'stripeEnabled' => ($adminSettings['stripe_enabled'] ?? 'off') === 'on',
                'paypalEnabled' => ($adminSettings['paypal_enabled'] ?? 'off') === 'on',
                'planExpireDate' => Auth::user()->plan_expire_date,
            ]);
        } else {
            return back()->with('error', __('Permission denied'));
        }
    }

    public function startTrial(Plan $plan)
    {
        $user = Auth::user();

        if ($user->is_trial_done == 1 || $user->is_trial_done == 2) {
            return back()->with('error', __('Your Plan trial already done.'));
        }

        if (!$plan->trial || !$plan->status) {
            return back()->with('error', __('Plan Not Found.'));
        }

        $result = assignPlan($plan->id, 'Trial', null, null, $user->id);
        if ($result['is_success']) {
            return back()->with('success', __('Your trial has been started.'));
        }

        return back()->with('error', $result['error'] ?? __('Failed to start trial.'));
    }

    public function assignFreePlan(Request $request, Plan $plan)
    {
        $user = Auth::user();

        if (!$plan->free_plan || !$plan->status) {
            return back()->with('error', __('This plan is not a free plan.'));
        }

        $duration = $request->duration == 'Year' ? 'Year' : 'Month';
        $result = assignPlan($plan->id, $duration, null, null, $user->id);

        if ($result['is_success']) {
            $order = new Order();
            $order->order_id = strtoupper(substr(uniqid(), -12));
            $order->name = $user->name;
            $order->email = $user->email;
            $order->plan_name = $plan->name;
            $order->plan_id = $plan->id;
            $order->price = 0;
            $order->currency = admin_setting('defaultCurrency') ?? 'USD';
            $order->txn_id = '';
            $order->payment_type = '-';
            $order->payment_status = 'succeeded';
            $order->receipt = null;
            $order->created_by = $user->id;
            $order->save();

            return back()->with('success', __('Free plan has been assigned successfully.'));
        }

        return back()->with('error', $result['error'] ?? __('Failed to assign free plan.'));
    }
}
