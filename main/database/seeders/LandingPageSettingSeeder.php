<?php

namespace Database\Seeders;

use App\Models\LandingPageSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class LandingPageSettingSeeder extends Seeder
{
    /**
     * Seed default landing page settings into landing_page_settings table.
     */
    public function run(): void
    {
        if (!Schema::hasTable('landing_page_settings')) {
            return;
        }

        $defaults = [
            // Header
            'lp_header_show_nav' => '1',
            'lp_header_login_text' => 'Log in',
            'lp_header_cta_text' => 'Get Started',
            'lp_header_menus' => [
                ['label' => 'Features', 'href' => '#features'],
                ['label' => 'Pricing', 'href' => '#pricing'],
                ['label' => 'How It Works', 'href' => '#how-it-works'],
                ['label' => 'Contact Us', 'href' => '#contact'],
            ],

            // Hero
            'lp_hero_badge' => 'Multi-Tenant SaaS Platform',
            'lp_hero_title' => 'Manage your tenants, teams, and subscriptions in one place.',
            'lp_hero_subtitle' => 'Launch and scale your SaaS business with built-in tenant isolation, role-based permissions, flexible billing plans, and real-time analytics.',
            'lp_hero_primary_btn' => 'Start Free Trial',
            'lp_hero_secondary_btn' => 'View Pricing',
            'lp_hero_highlights' => [
                'Role-Based Security',
                'Stripe, PayPal & Bank Transfer',
                'Unlimited Staff Management',
            ],
            'lp_hero_card_badge' => 'Live Ready',
            'lp_hero_card_items' => [
                'Super Admin & Company Dashboards',
                'Automated Invoices & Coupon Engine',
                'Custom Brand & Theme Controls',
            ],

            // Features
            'lp_features_enabled' => '1',
            'lp_features_tag' => 'Features',
            'lp_features_title' => 'Everything you need to run a multi-tenant business',
            'lp_features_items' => [
                [
                    'icon' => 'layers',
                    'title' => 'Multi-Tenant Workspaces',
                    'desc' => 'Isolated tenant accounts with dedicated dashboards, team members, and settings.',
                ],
                [
                    'icon' => 'lock',
                    'title' => 'Roles & Permissions',
                    'desc' => 'Granular role-based access control, user impersonation, and login history tracking.',
                ],
                [
                    'icon' => 'credit-card',
                    'title' => 'SaaS Subscriptions & Billing',
                    'desc' => 'Built-in plans, discount coupons, invoices, Stripe, PayPal, and bank transfer approvals.',
                ],
                [
                    'icon' => 'folder',
                    'title' => 'Media Library',
                    'desc' => 'Centralized file and asset manager with directory organization and storage limits.',
                ],
                [
                    'icon' => 'mail',
                    'title' => 'Email Templates & Alerts',
                    'desc' => 'Multi-language email templates and configurable notification triggers out of the box.',
                ],
                [
                    'icon' => 'globe',
                    'title' => 'Multi-Language & RTL',
                    'desc' => 'Built-in translation manager and full Left-to-Right / Right-to-Left layout support.',
                ],
            ],

            // Pricing
            'lp_pricing_enabled' => '1',
            'lp_pricing_tag' => 'Pricing Plans',
            'lp_pricing_title' => 'Simple, transparent pricing',

            // How It Works
            'lp_steps_enabled' => '1',
            'lp_steps_tag' => 'How It Works',
            'lp_steps_title' => 'Up and running in minutes',
            'lp_steps_items' => [
                [
                    'num' => '01',
                    'title' => 'Create Your Account',
                    'desc' => 'Register your company workspace in seconds and start with a free or trial plan.',
                ],
                [
                    'num' => '02',
                    'title' => 'Invite Your Team',
                    'desc' => 'Assign roles, permissions, and manage staff access from one clean dashboard.',
                ],
                [
                    'num' => '03',
                    'title' => 'Scale With Confidence',
                    'desc' => 'Upgrade plans anytime, track orders, and customize your brand appearance.',
                ],
            ],

            // Contact Us
            'lp_contact_enabled' => '1',
            'lp_contact_tag' => 'Contact Us',
            'lp_contact_title' => 'Have questions? Get in touch.',
            'lp_contact_subtitle' => 'Reach out to our team for custom plans, onboarding assistance, or technical questions.',
            'lp_contact_email' => 'support@example.com',
            'lp_contact_response_time' => 'Within 24 business hours',
            'lp_contact_sales_note' => 'Dedicated workspace setup help',

            // Newsletter
            'lp_newsletter_enabled' => '1',
            'lp_newsletter_tag' => 'Newsletter',
            'lp_newsletter_title' => 'Stay updated with product releases',
            'lp_newsletter_subtitle' => 'Get occasional updates on new features, tips, and platform improvements.',
            'lp_newsletter_placeholder' => 'Enter your email',
            'lp_newsletter_btn' => 'Subscribe',
        ];

        if (LandingPageSetting::where('key', LandingPageSetting::STORAGE_KEY)->exists()) {
            return;
        }

        // Remove any legacy row-per-key entries before storing unified JSON
        LandingPageSetting::where('key', '!=', LandingPageSetting::STORAGE_KEY)->delete();

        LandingPageSetting::saveAllSettings($defaults);
    }
}
