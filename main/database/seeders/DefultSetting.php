<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

use App\Models\User;
use Illuminate\Support\Facades\Artisan;

class DefultSetting extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
            // admin settings
            $admin = User::where('type', 'superadmin')->first();

            $admin_settings = [
                // Brand Settings
                'logo_light' => 'logo_light.png',
                'logo_dark' => 'logo_dark.png',
                'favicon' => 'favicon.png',
                'titleText' => !empty(env('APP_NAME')) ? env('APP_NAME') : 'Tenant Stack',
                'footerText' => 'Copyright © ' . (!empty(env('APP_NAME')) ? env('APP_NAME') : 'Tenant Stack'),
                'sidebarVariant' => 'inset',
                'sidebarStyle' => 'plain',
                'layoutDirection' => 'ltr',
                'themeColor' => 'orange',
                'customColor' => '#f87941',

                // System Settings
                'defaultLanguage' => 'en',
                'dateFormat' => 'Y-m-d',
                'timeFormat' => 'H:i',
                'calendarStartDay' => '0',
                'enableRegistration' => 'on',
                'enableEmailVerification' => 'off',
                'termsConditionsUrl' => '',

                // Currency Settings
                'defaultCurrency' => 'USD',
                'currencySymbol' => '$',
                'currency_format' => '2',
                'decimalFormat' => '2',
                'decimalSeparator' => '.',
                'thousandsSeparator' => ',',
                'floatNumber' => '1',
                'currencySymbolSpace' => '0',
                'currencySymbolPosition' => 'left',

                // Invoice Settings
                'invoice_prefix' => 'INV-',
                'quote_prefix' => 'QUO-',
                'invoice_next_number' => '1',
                'quote_next_number' => '1',
                'invoice_default_due_days' => '30',
                'invoice_default_terms' => 'Payment is due within the number of days stated on the invoice.',

                // SEO Settings
                'metaKeywords' => 'tenant stack, saas, dashboard, admin, panel, management',
                'metaTitle' => !empty(env('APP_NAME')) ? env('APP_NAME') . ' - Dashboard' : 'Tenant Stack - Dashboard',
                'metaDescription' => 'Modern SaaS dashboard and multi-tenant management system built with Laravel and React',
                'metaImage' => 'meta_image.png',

                // storage Settings
                'storageType' => 'local',
                'allowedFileTypes' => 'jpg,png,webp,gif,jpeg,pdf',
                'maxUploadSize' => '2048',

                // Cookie Settings
                'enableCookiePopup' => '1',
                'enableLogging' => '0',
                'strictlyNecessaryCookies' => '1',
                'cookieTitle' => 'Cookie Consent',
                'strictlyCookieTitle' => 'Strictly Necessary Cookies',
                'cookieDescription' => 'We use cookies to enhance your browsing experience and provide personalized content.',
                'strictlyCookieDescription' => 'These cookies are essential for the website to function properly.',
                'contactUsDescription' => 'If you have any questions about our cookie policy, please contact us.',
                'contactUsUrl' => 'https://example.com/contact',

                // Payment Gateway Settings
                'stripe_enabled' => 'off',
                'stripe_key' => '',
                'stripe_secret' => '',
                'paypal_enabled' => 'off',
                'paypal_mode' => 'sandbox',
                'paypal_client_id' => '',
                'paypal_secret_key' => '',
            ];

            foreach($admin_settings as $key => $value){
                Setting::firstOrCreate(
                    ['key' => $key, 'created_by' => $admin->id],
                    ['value' => $value]
                );
            }

        Artisan::call('cache:clear');
    }
}
