<?php

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use App\Events\DefaultData;
use App\Events\GivePermissionToRole;
use App\Models\Setting;
use App\Models\User;
use Spatie\Permission\Models\Role;
use App\Services\DynamicStorageService;
use App\Services\StorageConfigService;

if (!function_exists('creatorId')) {
    function creatorId()
    {
        if (Auth::user()->type == 'superadmin' || Auth::user()->type == 'company') {
            return Auth::user()->id;
        } else {
            return Auth::user()->created_by;
        }
    }
}

if (!function_exists('creatorUser')) {
    function creatorUser()
    {
        if (Auth::user() && in_array(Auth::user()->type, ['superadmin', 'company'])) {
            return Auth::user();
        } else {
            return Auth::user()->createdBy();
        }
    }
}

if (!function_exists('setSetting')) {
    function setSetting(string $key, $value, $userId = null, $isPublic = true): void
    {
        $createdBy = $userId ?? creatorId();
        Setting::updateOrCreate(
            ['key' => $key, 'created_by' => $createdBy],
            ['value' => $value, 'is_public' => $isPublic]
        );

        Cache::forget('company_settings_' . $createdBy);
        Cache::forget('company_settings_' . $createdBy . '_public');

        // Clear admin cache when admin updates settings
        if (Auth::check() && (Auth::user()->type == 'superadmin' || (!isSaaS() && Auth::user()->type == 'company'))) {
            Cache::forget('admin_settings');
            Cache::forget('admin_settings_public');
        }
    }
}

if (!function_exists('getAdminAllSetting')) {
    function getAdminAllSetting($publicOnly = false)
    {
        $cacheKey = $publicOnly ? 'admin_settings_public' : 'admin_settings';
        $settings = Cache::rememberForever($cacheKey, function () use ($publicOnly) {
            $admin = User::where('type', 'superadmin')->first() ?: User::where('type', 'company')->first();
            if ($admin) {
                $query = Setting::where('created_by', $admin->id);
                if ($publicOnly) {
                    $query->where('is_public', 1);
                }
                return $query->pluck('value', 'key')->toArray();
            }
            return [];
        });

        // Always inject admin user's theme_mode as single source of truth
        $company = Cache::rememberForever('company_user_theme', function () {
            return User::where('type', 'superadmin')->first(['id', 'theme_mode'])
                ?: User::where('type', 'company')->first(['id', 'theme_mode']);
        });
        if ($company) {
            $settings['themeMode'] = $company->theme_mode ?? 'light';
        }

        return $settings;
    }
}

if (!function_exists('isSaaS')) {
    function isSaaS(): bool
    {
        return true;
    }
}

if (!function_exists('getCompanyAllSetting')) {
    function getCompanyAllSetting($user_id = null, $publicOnly = false)
    {
        $user = $user_id ? User::find($user_id) : auth()->user();

        if (!$user) return [];

        if (!in_array($user->type, ['company', 'superadmin'])) {
            $user = User::find($user->created_by);
        }

        if ($user) {
            $key = $publicOnly ? 'company_settings_' . $user->id . '_public' : 'company_settings_' . $user->id;
            return Cache::rememberForever($key, function () use ($user, $publicOnly) {
                $query = Setting::where('created_by', $user->id);
                if ($publicOnly) {
                    $query->where('is_public', 1);
                }
                return $query->pluck('value', 'key')->toArray();
            });
        }

        return [];
    }
}

if (!function_exists('admin_setting')) {
    function admin_setting($key)
    {
        if ($key) {
            $admin_settings = getAdminAllSetting();
            return array_key_exists($key, $admin_settings) ? $admin_settings[$key] : null;
        }
    }
}

if (!function_exists('company_setting')) {
    function company_setting($key, $user_id = null)
    {
        if ($key) {
            $company_settings = getCompanyAllSetting($user_id);
            return $company_settings[$key] ?? null;
        }
        return null;
    }
}

if (!function_exists('getImageUrlPrefix')) {
    function getImageUrlPrefix(): string
    {
        $storageType = admin_setting('storageType') ?: 'local';

        switch ($storageType) {
            case 's3':
            case 'aws_s3':
                $endpoint = admin_setting('awsEndpoint');
                if ($endpoint && strpos($endpoint, 'amazonaws.com') === false) {
                    return rtrim($endpoint, '/') . '/media/';
                }
                $bucket = admin_setting('awsBucket');
                $region = admin_setting('awsDefaultRegion');
                return "https://{$bucket}.s3.{$region}.amazonaws.com/media";

            case 'wasabi':
                $url = admin_setting('wasabiUrl');
                $bucket = admin_setting('wasabiBucket');
                return $url ? rtrim($url, '/') . '/' . $bucket . '/media' : url('/storage/media/');

            case 'local':
            default:
                return url('/storage/media/');
        }
    }
}

if (!function_exists('ActivatedModule')) {
    function ActivatedModule($user_id = null)
    {
        return [];
    }
}

if (!function_exists('Module_is_active')) {
    function Module_is_active($module, $user_id = null)
    {
        return false;
    }
}





// for plan assign
if (!function_exists('assignPlan')) {
    function assignPlan($plan_id = null, $duration = null, $modules = null, $counter = null, $user_id = null)
    {
        $user = $user_id != null ? User::find($user_id) : User::find(Auth::user()->id);

        $plan = $plan_id != null
            ? \App\Models\Plan::find($plan_id)
            : \App\Models\Plan::where('free_plan', 1)->first();

        if ($plan && $user) {
            // If custom counter is provided, use it to set plan limits
            if ($counter != null && (isset($counter['user_counter']) || isset($counter['storage_limit']))) {
                $plan->number_of_users = $counter['user_counter'] ?? $plan->number_of_users;
                if (isset($counter['storage_limit'])) {
                    $plan->storage_limit = $counter['storage_limit'] == 0 ? 0 : $counter['storage_limit'] * 1024 * 1024;
                }
            }
            $user->total_user = $plan->number_of_users;
            $user->storage_limit = $plan->storage_limit;
            $user->active_plan = $plan->id;
            if (!empty($duration)) {
                if ($duration == 'Month') {
                    $user->plan_expire_date = \Carbon\Carbon::now()->addMonths(1)->isoFormat('YYYY-MM-DD');
                    if ($user->is_trial_done == 2) {
                        $user->is_trial_done = 1;
                    }
                } elseif ($duration == 'Year') {
                    $user->plan_expire_date = \Carbon\Carbon::now()->addYears(1)->isoFormat('YYYY-MM-DD');
                    if ($user->is_trial_done == 2) {
                        $user->is_trial_done = 1;
                    }
                } elseif ($duration == 'Trial') {
                    $user->plan_expire_date = \Carbon\Carbon::now()->addDays((int)$plan->trial_days)->isoFormat('YYYY-MM-DD');
                    $user->is_trial_done = 2;
                } else {
                    $user->plan_expire_date = null;
                }
            } else {
                $user->plan_expire_date = null;
            }

            $user->save();

            // User count management logic
            $users = User::where('created_by', $user->id)->where('is_disable', 0)->get();
            $total = $users->count();

            if ($user->total_user == -1) {
                $users = User::where('created_by', $user->id)->get();
                foreach ($users as $item) {
                    $item->is_disable = 0;
                    $item->is_enable_login = 1;
                    $item->save();
                }
            } elseif ($user->total_user > 0) {
                if ($total > $user->total_user) {
                    $count = $total - $user->total_user;
                    $usersToDisable = User::orderBy('created_at', 'desc')
                        ->where('created_by', $user->id)
                        ->where('is_disable', 0)
                        ->take($count)
                        ->get();
                    foreach ($usersToDisable as $userItem) {
                        $userItem->is_disable = 1;
                        $userItem->is_enable_login = 0;
                        $userItem->save();
                    }
                } else {
                    $count = $user->total_user - $total;
                    $usersToEnable = User::where('created_by', $user->id)
                        ->where('is_disable', 1)
                        ->take($count)
                        ->get();

                    foreach ($usersToEnable as $userItem) {
                        $userItem->is_disable = 0;
                        $userItem->is_enable_login = 1;
                        $userItem->save();
                    }
                }
            }

            $superAdmin = User::where('type', 'superadmin')->first();

            if (admin_setting('Plan Purchase') == 'on') {
                if ($superAdmin && $duration !== 'Trial') {
                    $emailData = [
                        'company_name' => $user->name,
                        'plan_name'    => $plan->name,
                        'plan_price'   => $duration == 'Month' ? $plan->package_price_monthly : $plan->package_price_yearly,
                        'plan_duration' => $duration ?? 'Lifetime',
                    ];

                    \App\Models\EmailTemplate::sendEmailTemplate('Plan Purchase', [$superAdmin->email], $emailData, $superAdmin->id);
                }
            }

            return ['is_success' => true];
        } else {
            return [
                'is_success' => false,
                'error' => __('Plan is deleted.'),
            ];
        }
    }
}

// Plan check
if (!function_exists('canCreateUser')) {
    function canCreateUser($userId = null)
    {
        $user = $userId ? User::find($userId) : Auth::user();

        if (!$user) {
            return ['can_create' => false, 'message' => __('User not found')];
        }

        $creator = ($user->type == 'company' || $user->type == 'superadmin') ? $user : User::find($user->created_by);

        if (!$creator) {
            return ['can_create' => false, 'message' => __('Creator not found')];
        }

        if ($creator->total_user == -1) {
            return ['can_create' => true];
        }

        $currentUserCount = User::where('created_by', $creator->id)->where('is_disable', 0)->count();

        if ($currentUserCount >= $creator->total_user) {
            return ['can_create' => false, 'message' => __('You have reached the maximum user limit. Please upgrade your plan.')];
        }

        return ['can_create' => true];
    }
}

// Plan resource limit check (projects, tasks, clients, invoices)
if (!function_exists('canCreateResource')) {
    function canCreateResource($table, $limitField, $userId = null)
    {
        $user = $userId ? User::find($userId) : Auth::user();

        if (!$user) {
            return ['can_create' => false, 'message' => __('User not found')];
        }

        if ($user->type == 'superadmin') {
            return ['can_create' => true];
        }

        $creator = $user->type == 'company' ? $user : User::find($user->created_by);

        if (!$creator) {
            return ['can_create' => false, 'message' => __('Creator not found')];
        }

        if (!$creator->active_plan
            || !\Illuminate\Support\Facades\Schema::hasTable('plans')
            || !\Illuminate\Support\Facades\Schema::hasColumn('plans', $limitField)
            || !\Illuminate\Support\Facades\Schema::hasTable($table)) {
            return ['can_create' => true];
        }

        $plan = \App\Models\Plan::find($creator->active_plan);

        if (!$plan || $plan->$limitField === null || (int) $plan->$limitField == -1) {
            return ['can_create' => true];
        }

        $query = \Illuminate\Support\Facades\DB::table($table)->where('created_by', $creator->id);

        // Quotes do not count towards the invoice limit
        if ($table == 'invoices' && \Illuminate\Support\Facades\Schema::hasColumn('invoices', 'type')) {
            $query->where('type', 'invoice');
        }

        if ($query->count() >= (int) $plan->$limitField) {
            return ['can_create' => false, 'message' => __('You have reached the maximum :resource limit of your plan. Please upgrade your plan.', ['resource' => __(str_replace('_', ' ', $table))])];
        }

        return ['can_create' => true];
    }
}

// use coupon
if (!function_exists('recordCouponUsage')) {
    function recordCouponUsage($couponId, $userId, $orderId = null)
    {
        \App\Models\UserCoupon::create([
            'coupon_id' => $couponId,
            'user_id' => $userId,
            'order_id' => $orderId
        ]);

        return true;
    }
}

// apply coupon
if (!function_exists('applyCouponDiscount')) {
    function applyCouponDiscount($couponCode, $originalAmount, $userId = null)
    {
        $coupon = \App\Models\Coupon::where('code', $couponCode)
            ->where('status', true)
            ->first();

        if (!$coupon) {
            return ['valid' => false, 'message' => __('Invalid coupon code')];
        }

        if ($coupon->expiry_date && $coupon->expiry_date < now()) {
            return ['valid' => false, 'message' => __('Coupon has expired')];
        }

        if ($coupon->limit) {
            $usageCount = \App\Models\UserCoupon::where('coupon_id', $coupon->id)->count();
            if ($usageCount >= $coupon->limit) {
                return ['valid' => false, 'message' => __('Coupon usage limit exceeded')];
            }
        }

        if ($userId && $coupon->limit_per_user) {
            $userUsageCount = \App\Models\UserCoupon::where('coupon_id', $coupon->id)
                ->where('user_id', $userId)->count();
            if ($userUsageCount >= $coupon->limit_per_user) {
                return ['valid' => false, 'message' => __('You have exceeded the usage limit for this coupon')];
            }
        }

        if ($coupon->minimum_spend && $originalAmount < $coupon->minimum_spend) {
            return ['valid' => false, 'message' => __('Minimum spend amount not met')];
        }

        if ($coupon->maximum_spend && $originalAmount > $coupon->maximum_spend) {
            return ['valid' => false, 'message' => __('Maximum spend amount exceeded')];
        }

        $discountAmount = 0;

        switch ($coupon->type) {
            case 'percentage':
                $discountAmount = ($originalAmount * $coupon->discount) / 100;
                break;
            case 'flat':
                $discountAmount = min($coupon->discount, $originalAmount);
                break;
            case 'fixed':
                $discountAmount = max(0, $originalAmount - $coupon->discount);
                return [
                    'valid' => true,
                    'coupon' => $coupon,
                    'discount_amount' => $coupon->discount,
                    'final_amount' => $discountAmount
                ];
        }

        $finalAmount = max(0, $originalAmount - $discountAmount);

        return [
            'valid' => true,
            'coupon' => $coupon,
            'discount_amount' => $discountAmount,
            'final_amount' => $finalAmount
        ];
    }
}

if (!function_exists('SetConfigEmail')) {
    function SetConfigEmail($user_id = null)
    {
        try {
            if (!empty($user_id)) {
                $company_settings = getCompanyAllSetting($user_id);
            } elseif (Auth::check()) {
                $company_settings = getCompanyAllSetting();
            } else {
                $adminUser = User::where('type', 'superadmin')->first() ?: User::where('type', 'company')->first();
                $user_id = $adminUser?->id;
                $company_settings = getCompanyAllSetting($user_id);
            }
            if (empty($company_settings['email_host'])) {
                throw new \Exception(__('Email host is not configured'));
            }

            config([
                'mail.default' => $company_settings['email_driver'] ?? 'smtp',
                'mail.mailers.smtp.host' => $company_settings['email_host'],
                'mail.mailers.smtp.port' => $company_settings['email_port'] ?? 587,
                'mail.mailers.smtp.encryption' => $company_settings['email_encryption'] ?? 'tls',
                'mail.mailers.smtp.username' => $company_settings['email_username'] ?? '',
                'mail.mailers.smtp.password' => $company_settings['email_password'] ?? '',
                'mail.from.address' => $company_settings['email_fromAddress'] ?? 'noreply@example.com',
            ]);
            return true;
        } catch (\Exception $e) {
            throw new \Exception($e->getMessage());
        }
    }
}

// Money formatting for server rendered output (PDF, email) using the same company settings as the frontend formatCurrency()
if (!function_exists('formatCompanyCurrency')) {
    function formatCompanyCurrency($amount, $user_id = null, $currencyCode = null)
    {
        $settings = getCompanyAllSetting($user_id);

        $decimalPlaces = (int) ($settings['decimalFormat'] ?? 2);
        $decimalSeparator = $settings['decimalSeparator'] ?? '.';
        $thousandsSeparator = $settings['thousandsSeparator'] ?? ',';
        $floatNumber = ($settings['floatNumber'] ?? '1') !== '0';
        $symbolSpace = ($settings['currencySymbolSpace'] ?? '0') === '1';
        $symbolPosition = $settings['currencySymbolPosition'] ?? 'before';
        $symbol = !empty($currencyCode) ? $currencyCode : ($settings['currencySymbol'] ?? '$');

        $number = (float) $amount;
        if (!$floatNumber) {
            $number = floor($number);
        }

        $formatted = number_format($number, $decimalPlaces, $decimalSeparator, $thousandsSeparator === 'none' ? '' : $thousandsSeparator);
        $space = $symbolSpace ? ' ' : '';

        return $symbolPosition === 'before'
            ? $symbol . $space . $formatted
            : $formatted . $space . $symbol;
    }
}

if (!function_exists('isLandingPageEnabled')) {
    function isLandingPageEnabled()
    {
        return admin_setting('landingPageEnabled') === 'on';
    }
}

if (!function_exists('upload_file')) {
    function upload_file($request, $key_name, $name, $path)
    {
        try {
            $config = StorageConfigService::getStorageConfig();

            $file = $request->$key_name;
            $extension = strtolower($file->getClientOriginalExtension());
            $allowed_extensions = explode(',', $config['allowed_file_types']);
            if (empty($extension) || !in_array($extension, $allowed_extensions)) {
                return [
                    'flag' => 0,
                    'msg'  => 'The ' . $key_name . ' must be a file of type: ' . $config['allowed_file_types'] . '.',
                ];
            }

            $validation = [
                'mimes:' . $config['allowed_file_types'],
                'max:' . $config['max_file_size_kb'],
            ];

            $validator = \Validator::make($request->all(), [$key_name => $validation]);

            if ($validator->fails()) {
                return ['flag' => 0, 'msg' => $validator->messages()->first()];
            }

            DynamicStorageService::configureDynamicDisks();
            $activeDisk = StorageConfigService::getActiveDisk();
            $file->storeAs('media/' . $path, $name, $activeDisk);

            return ['flag' => 1, 'msg' => 'success', 'url' => $path . '/' . $name];
        } catch (\Exception $e) {
            return ['flag' => 0, 'msg' => $e->getMessage()];
        }
    }
}

if (!function_exists('upload_base64_file')) {
    function upload_base64_file($base64_string, $name, $path)
    {
        try {
            $config = StorageConfigService::getStorageConfig();

            if (preg_match('/^data:([a-zA-Z0-9][a-zA-Z0-9\/+]*);base64,(.+)$/', $base64_string, $matches)) {
                $mimeType = $matches[1];
                $data = base64_decode($matches[2]);

                $mimeExtensions = [
                    'image/jpeg' => 'jpg', 'image/jpg' => 'jpg', 'image/png' => 'png',
                    'image/gif' => 'gif', 'image/svg+xml' => 'svg', 'application/pdf' => 'pdf',
                    'application/msword' => 'doc',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
                    'application/vnd.ms-excel' => 'xls',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' => 'xlsx',
                    'text/plain' => 'txt'
                ];
                $extension = $mimeExtensions[$mimeType] ?? null;

                if (!$extension) {
                    return ['flag' => 0, 'msg' => 'Unsupported file type'];
                }

                $allowed_extensions = explode(',', $config['allowed_file_types']);
                if (!in_array($extension, $allowed_extensions)) {
                    return ['flag' => 0, 'msg' => 'File type not allowed: ' . $extension];
                }

                if (strlen($data) > $config['max_file_size_kb'] * 1024) {
                    return ['flag' => 0, 'msg' => 'File size exceeds limit'];
                }

                DynamicStorageService::configureDynamicDisks();
                $activeDisk = StorageConfigService::getActiveDisk();
                $finalName = pathinfo($name, PATHINFO_EXTENSION) ? $name : $name . '.' . $extension;
                \Storage::disk($activeDisk)->put('media/' . $path . '/' . $finalName, $data);

                return ['flag' => 1, 'msg' => 'success', 'url' => $path . '/' . $finalName];
            }

            return ['flag' => 0, 'msg' => 'Invalid base64 format'];
        } catch (\Exception $e) {
            return ['flag' => 0, 'msg' => $e->getMessage()];
        }
    }
}

if (!function_exists('delete_file')) {
    function delete_file($url)
    {
        try {
            DynamicStorageService::configureDynamicDisks();
            $activeDisk = StorageConfigService::getActiveDisk();
            $filePath = 'media/' . $url;

            if (\Storage::disk($activeDisk)->exists($filePath)) {
                \Storage::disk($activeDisk)->delete($filePath);
                return ['flag' => 1, 'msg' => 'File deleted successfully'];
            }

            return ['flag' => 0, 'msg' => 'File not found'];
        } catch (\Exception $e) {
            return ['flag' => 0, 'msg' => $e->getMessage()];
        }
    }
}


if (!function_exists('ModuleAliasName')) {
    function ModuleAliasName($moduleName)
    {
        return $moduleName;
    }
}

if (!function_exists('parseBrowserData')) {
    function parseBrowserData(string $userAgent): array
    {
        $browser = 'Unknown';
        $os = 'Unknown';
        $deviceType = 'desktop';

        if (preg_match('/Chrome\/([0-9.]+)/', $userAgent)) {
            $browser = 'Chrome';
        } elseif (preg_match('/Firefox\/([0-9.]+)/', $userAgent)) {
            $browser = 'Firefox';
        } elseif (preg_match('/Safari\/([0-9.]+)/', $userAgent) && !preg_match('/Chrome/', $userAgent)) {
            $browser = 'Safari';
        } elseif (preg_match('/Edge\/([0-9.]+)/', $userAgent)) {
            $browser = 'Edge';
        }

        if (preg_match('/Windows NT/', $userAgent)) {
            $os = 'Windows';
        } elseif (preg_match('/Mac OS X/', $userAgent)) {
            $os = 'macOS';
        } elseif (preg_match('/Linux/', $userAgent)) {
            $os = 'Linux';
        } elseif (preg_match('/Android/', $userAgent)) {
            $os = 'Android';
            $deviceType = 'mobile';
        } elseif (preg_match('/iPhone|iPad/', $userAgent)) {
            $os = 'iOS';
            $deviceType = preg_match('/iPad/', $userAgent) ? 'tablet' : 'mobile';
        }

        return [
            'browser_name' => $browser,
            'os_name' => $os,
            'browser_language' => 'en',
            'device_type' => $deviceType,
        ];
    }
}

if (!function_exists('brandPrimaryHsl')) {
    /**
     * Super admin brand colour as an "H S% L%" string (used for the loading screen before React boots).
     */
    function brandPrimaryHsl(array $settings = []): string
    {
        $colors = [
            'zinc' => '#2f3035', 'blue' => '#3b82f6', 'green' => '#10b77f',
            'purple' => '#8b5cf6', 'orange' => '#f87941', 'red' => '#ef4444',
        ];
        $theme = $settings['themeColor'] ?? 'orange';
        $hex = $theme === 'custom' ? ($settings['customColor'] ?? '#f87941') : ($colors[$theme] ?? '#f87941');
        if (!preg_match('/^#[0-9a-fA-F]{6}$/', $hex)) {
            $hex = '#f87941';
        }

        $r = hexdec(substr($hex, 1, 2)) / 255;
        $g = hexdec(substr($hex, 3, 2)) / 255;
        $b = hexdec(substr($hex, 5, 2)) / 255;
        $max = max($r, $g, $b);
        $min = min($r, $g, $b);
        $l = ($max + $min) / 2;
        $h = 0;
        $s = 0;
        if ($max != $min) {
            $d = $max - $min;
            $s = $l > 0.5 ? $d / (2 - $max - $min) : $d / ($max + $min);
            if ($max == $r) {
                $h = ($g - $b) / $d + ($g < $b ? 6 : 0);
            } elseif ($max == $g) {
                $h = ($b - $r) / $d + 2;
            } else {
                $h = ($r - $g) / $d + 4;
            }
            $h /= 6;
        }

        return round($h * 360) . ' ' . round($s * 100) . '% ' . round($l * 100) . '%';
    }
}
