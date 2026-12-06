<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Events\PaypalPaymentStatus;
use App\Services\PaypalPaymentService;

class PaypalController extends Controller
{
    public function planPayWithPaypal(Request $request)
    {
        try {
            $plan = Plan::find($request->plan_id);
            $user = User::find($request->user_id ?: auth()->id());

            if ($plan && $user) {
                $admin_settings = getAdminAllSetting();
                $admin_currency = !empty($admin_settings['defaultCurrency']) ? $admin_settings['defaultCurrency'] : '';
                $duration = !empty($request->time_period) ? $request->time_period : 'Month';

                $price = ($duration == 'Year') ? $plan->package_price_yearly : $plan->package_price_monthly;
                $orderID = strtoupper(str_replace('.', '', uniqid('', true)));

                if ($request->coupon_code) {
                    $validation = applyCouponDiscount($request->coupon_code, $price, auth()->id());
                    if ($validation['valid']) {
                        $price = $validation['final_amount'];
                    }
                }

                if ($price <= 0) {
                    $assignPlan = assignPlan($plan->id, $duration, null, null, $user->id);
                    if ($assignPlan['is_success']) {
                        return redirect()->route('plans.index')->with('success', __('Plan activated successfully!'));
                    }
                    return redirect()->route('plans.index')->with('error', __('Something went wrong, please try again.'));
                }

                $paypalService = new PaypalPaymentService();

                $response = $paypalService->createOrder([
                    'amount' => $price,
                    'callback_url' => route('paypal.plan.status', [
                        $plan->id,
                        'amount' => $price,
                        'duration' => $duration,
                        'coupon_code' => $request->coupon_code,
                        'order_id' => $orderID,
                    ]),
                ]);

                if ($response['success']) {
                    $order = new Order();
                    $order->order_id = $orderID;
                    $order->name = $user->name ?: '';
                    $order->email = $user->email ?: '';
                    $order->plan_name = !empty($plan->name) ? $plan->name : 'Basic Package';
                    $order->plan_id = $plan->id;
                    $order->price = !empty($price) ? $price : 0;
                    $order->currency = $admin_currency;
                    $order->txn_id = $orderID ?: null;
                    $order->payment_type = 'Paypal';
                    $order->payment_status = 'pending';
                    $order->created_by = $user->id;
                    $order->save();

                    return redirect($response['approve_url']);
                }
                return redirect()->route('plans.index')->with('error', $response['error'] ?? __('Payment initialization failed.'));
            }

            return redirect()->route('plans.index')->with('error', __('The plan has been deleted.'));
        } catch (\Exception $e) {
            return redirect()->route('plans.index')->with('error', $e->getMessage());
        }
    }

    public function planGetPaypalStatus(Request $request, $plan_id)
    {
        try {
            $user = Auth::user();
            $plan = Plan::find($plan_id);
            $order = Order::where('order_id', $request->order_id)->first();

            if ($plan && $order) {
                $paypalService = new PaypalPaymentService();
                $response = $paypalService->captureOrder((string) $request->token);

                if ($response['success']) {
                    $assignPlan = assignPlan($plan->id, $request->duration, null, null, $user->id);

                    if ($assignPlan['is_success']) {
                        if ($request->coupon_code) {
                            $coupon = Coupon::where('code', $request->coupon_code)->first();
                            if ($coupon) {
                                recordCouponUsage($coupon->id, $user->id, $request->order_id);
                            }
                        }

                        try {
                            PaypalPaymentStatus::dispatch($plan, 'Subscription', $order);
                        } catch (\Exception $exception) {
                        }

                        $order->txn_id = $response['transaction_id'];
                        $order->payment_status = 'succeeded';
                        $order->save();
                        return redirect()->route('plans.index')->with('success', __('Plan activated successfully.'));
                    }
                }

                $order->payment_status = 'failed';
                $order->save();
            }

            return redirect()->route('plans.index')->with('error', __('Payment failed.'));
        } catch (\Exception $e) {
            return redirect()->route('plans.index')->with('error', $e->getMessage());
        }
    }
}
