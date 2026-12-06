<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Http\Request;
use App\Events\StripePaymentStatus;
use App\Services\StripeService;

class StripeController extends Controller
{
    public function planPayWithStripe(Request $request)
    {
        try {
            $plan = Plan::find($request->plan_id);
            $user = User::find($request->user_id ?: auth()->id());

            if (!$plan || !$user) {
                return redirect()->route('plans.index')->with('error', __('The Plan has been deleted.'));
            }

            $admin_settings = getAdminAllSetting();
            $admin_currency = !empty($admin_settings['defaultCurrency']) ? $admin_settings['defaultCurrency'] : '';
            $duration = !empty($request->time_period) ? $request->time_period : 'Month';

            $price = ($duration == 'Year') ? $plan->package_price_yearly : $plan->package_price_monthly;
            $orderID = strtoupper(substr(uniqid(), -12));

            if ($request->coupon_code) {
                $validation = applyCouponDiscount($request->coupon_code, $price, auth()->id());
                if ($validation['valid']) {
                    $price = $validation['final_amount'];
                }
            }

            if ($price <= 0) {
                $assignPlan = assignPlan($plan->id, $duration, null, null, $user->id);
                if ($assignPlan['is_success']) {
                    return redirect()->route('plans.index')->with('success', __('Plan activated Successfully!'));
                }
                return redirect()->route('plans.index')->with('error', __('Something went wrong, Please try again,'));
            }

            $service = new StripeService();
            $stripe_session = $service->initiatePayment([
                'amount' => $price,
                'product_name' => $plan->name ?? 'Basic Package',
                'description' => "{$plan->name} - {$duration}",
                'callback_url' => route('payment.stripe.status', ['order_id' => $orderID]),
                'order_id' => $orderID,
                'metadata' => [
                    'plan_id' => $plan->id,
                    'duration' => $duration,
                    'coupon_code' => $request->coupon_code,
                    'user_id' => $user->id,
                ],
            ]);

            if (isset($stripe_session->url)) {
                $order = new Order();
                $order->order_id = $orderID;
                $order->name = $user->name ?? '';
                $order->email = $user->email ?? '';
                $order->plan_name = !empty($plan->name) ? $plan->name : 'Basic Package';
                $order->plan_id = $plan->id;
                $order->price = !empty($price) ? $price : 0;
                $order->currency = $admin_currency;
                $order->txn_id = $stripe_session->id;
                $order->payment_type = 'Stripe';
                $order->payment_status = 'pending';
                $order->receipt = null;
                $order->created_by = $user->id;
                $order->save();

                return redirect()->to($stripe_session->url);
            }

            return redirect()->route('plans.index')->with('error', __('Failed to create Stripe session.'));
        } catch (\Exception $e) {
            return redirect()->route('plans.index')->with('error', $e->getMessage());
        }
    }

    public function planGetStripeStatus(Request $request)
    {
        try {
            $order = Order::where('order_id', $request->order_id)->first();
            if (!$order) {
                return redirect()->route('plans.index')->with('error', __('Something went wrong, Please try again,'));
            }

            $service = new StripeService();
            if ($request->return_type == 'success' && $service->verifyPayment($request)) {
                $plan = Plan::find($request->plan_id);
                $assignPlan = assignPlan($plan->id, $request->duration, null, null, $request->user_id);

                if ($assignPlan['is_success']) {
                    $order->payment_status = 'succeeded';
                    $order->receipt = $request->receipt_url;
                    $order->save();

                    if ($request->coupon_code) {
                        $coupon = Coupon::where('code', $request->coupon_code)->first();
                        if ($coupon) {
                            recordCouponUsage($coupon->id, $request->user_id, $request->order_id);
                        }
                    }

                    try {
                        StripePaymentStatus::dispatch($plan, 'Subscription', $order);
                    } catch (\Exception $e) {
                    }

                    return redirect()->route('plans.index')->with('success', __('Plan activated Successfully!'));
                }
            }

            $order->payment_status = 'failed';
            $order->save();
            return redirect()->route('plans.index')->with('error', __('Something went wrong, Please try again,'));
        } catch (\Exception $exception) {
            return redirect()->route('plans.index')->with('error', $exception->getMessage());
        }
    }
}
