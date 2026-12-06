<?php

namespace Database\Seeders;

use App\Models\User;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

class PermissionRoleSeeder extends Seeder
{
    public function run()
    {
        Model::unguard();
        Artisan::call('cache:clear');

        // Create Super Admin User
        $superAdmin = User::firstOrCreate(
            ['type' => 'superadmin'],
            [
                'name' => 'Super Admin',
                'email' => 'superadmin@example.com',
                'email_verified_at' => now(),
                'password' => Hash::make('1234'),
                'mobile_no' => '+133344455566',
                'lang' => 'en',
                'creator_id' => null,
                'created_by' => null
            ]
        );

        // Create Company User
        $company = User::firstOrCreate(
            ['email' => 'company@example.com'],
            [
                'name' => 'Company',
                'email_verified_at' => now(),
                'password' => Hash::make('1234'),
                'mobile_no' => '1234567890',
                'type' => 'company',
                'lang' => 'en',
                'creator_id' => $superAdmin?->id,
                'created_by' => $superAdmin?->id
            ]
        );

        $permissions = [
            // Dashboard permissions
            ['name' => 'manage-dashboard', 'module' => 'dashboard', 'label' => 'Manage Dashboard'],

            // User management
            ['name' => 'manage-users', 'module' => 'users', 'label' => 'Manage Users'],
            ['name' => 'manage-any-users', 'module' => 'users', 'label' => 'Manage All Users'],
            ['name' => 'manage-own-users', 'module' => 'users', 'label' => 'Manage Own Users'],
            ['name' => 'create-users', 'module' => 'users', 'label' => 'Create Users'],
            ['name' => 'edit-users', 'module' => 'users', 'label' => 'Edit Users'],
            ['name' => 'delete-users', 'module' => 'users', 'label' => 'Delete Users'],
            ['name' => 'change-password-users', 'module' => 'users', 'label' => 'Change Password Users'],
            ['name' => 'impersonate-users', 'module' => 'users', 'label' => 'Login As User'],
            ['name' => 'toggle-status-users', 'module' => 'users', 'label' => 'Change Status Users'],
            ['name' => 'view-login-history', 'module' => 'users', 'label' => 'View Login History'],

            // Role management
            ['name' => 'manage-roles', 'module' => 'roles', 'label' => 'Manage Roles'],
            ['name' => 'create-roles', 'module' => 'roles', 'label' => 'Create Roles'],
            ['name' => 'edit-roles', 'module' => 'roles', 'label' => 'Edit Roles'],
            ['name' => 'delete-roles', 'module' => 'roles', 'label' => 'Delete Roles'],


            // Settings management
            ['name' => 'manage-settings', 'module' => 'settings', 'label' => 'Manage Settings'],
            ['name' => 'edit-settings', 'module' => 'settings', 'label' => 'Edit Settings'],
            ['name' => 'manage-brand-settings', 'module' => 'settings', 'label' => 'Manage Brand Settings'],
            ['name' => 'edit-brand-settings', 'module' => 'settings', 'label' => 'Edit Brand Settings'],
            ['name' => 'manage-system-settings', 'module' => 'settings', 'label' => 'Manage System Settings'],
            ['name' => 'edit-system-settings', 'module' => 'settings', 'label' => 'Edit System Settings'],
            ['name' => 'manage-currency-settings', 'module' => 'settings', 'label' => 'Manage Currency Settings'],
            ['name' => 'edit-currency-settings', 'module' => 'settings', 'label' => 'Edit Currency Settings'],
            ['name' => 'manage-seo-settings', 'module' => 'settings', 'label' => 'Manage SEO Settings'],
            ['name' => 'edit-seo-settings', 'module' => 'settings', 'label' => 'Edit SEO Settings'],
            ['name' => 'manage-storage-settings', 'module' => 'settings', 'label' => 'Manage Storage Settings'],
            ['name' => 'edit-storage-settings', 'module' => 'settings', 'label' => 'Edit Storage Settings'],
            ['name' => 'manage-email-settings', 'module' => 'settings', 'label' => 'Manage Email Settings'],
            ['name' => 'edit-email-settings', 'module' => 'settings', 'label' => 'Edit Email Settings'],
            ['name' => 'test-email', 'module' => 'settings', 'label' => 'Test Email'],

            // Media management
            ['name' => 'manage-media', 'module' => 'media', 'label' => 'Manage Media'],
            ['name' => 'manage-any-media', 'module' => 'media', 'label' => 'Manage All Media'],
            ['name' => 'manage-own-media', 'module' => 'media', 'label' => 'Manage Own Media'],
            ['name' => 'create-media', 'module' => 'media', 'label' => 'Create Media'],
            ['name' => 'download-media', 'module' => 'media', 'label' => 'Download Media'],
            ['name' => 'delete-media', 'module' => 'media', 'label' => 'Delete Media'],
            ['name' => 'manage-media-directories', 'module' => 'media', 'label' => 'Manage Media Directories'],
            ['name' => 'manage-any-media-directories', 'module' => 'media', 'label' => 'Manage All Media Directories'],
            ['name' => 'manage-own-media-directories', 'module' => 'media', 'label' => 'Manage Own Media Directories'],
            ['name' => 'create-media-directories', 'module' => 'media', 'label' => 'Create Media Directories'],
            ['name' => 'edit-media-directories', 'module' => 'media', 'label' => 'Edit Media Directories'],
            ['name' => 'delete-media-directories', 'module' => 'media', 'label' => 'Delete Media Directories'],

            // Language management
            ['name' => 'manage-languages', 'module' => 'languages', 'label' => 'Manage Languages'],
            ['name' => 'edit-languages', 'module' => 'languages', 'label' => 'Edit Languages'],

            // Profile management
            ['name' => 'manage-profile', 'module' => 'profile', 'label' => 'Manage Profile'],
            ['name' => 'edit-profile', 'module' => 'profile', 'label' => 'Edit Profile'],
            ['name' => 'change-password-profile', 'module' => 'profile', 'label' => 'Change Password Profile'],

            ['name' => 'manage-email-notification-settings', 'module' => 'settings', 'label' => 'Manage Email Notification Settings'],
            ['name' => 'manage-email-templates', 'module' => 'email-templates', 'label' => 'Manage Email Templates'],
            ['name' => 'edit-email-templates', 'module' => 'email-templates', 'label' => 'Edit Email Templates'],
            ['name' => 'manage-cache-settings', 'module' => 'settings', 'label' => 'Manage Cache Settings'],
            ['name' => 'clear-cache', 'module' => 'settings', 'label' => 'Clear Cache'],
            ['name' => 'manage-cookie-settings', 'module' => 'settings', 'label' => 'Manage Cookie Settings'],
            ['name' => 'edit-cookie-settings', 'module' => 'settings', 'label' => 'Edit Cookie Settings'],
        ];

        $companyPermissions = [
            'manage-dashboard',
            'manage-users', 'manage-any-users', 'manage-own-users', 'create-users', 'edit-users', 'delete-users', 'change-password-users', 'toggle-status-users', 'impersonate-users', 'view-login-history',
            'manage-roles', 'view-roles', 'create-roles', 'edit-roles', 'delete-roles',
            'manage-settings', 'edit-settings', 'manage-brand-settings', 'edit-brand-settings', 'manage-system-settings', 'edit-system-settings', 'manage-email-settings', 'edit-email-settings', 'test-email',
            'manage-currency-settings', 'edit-currency-settings', 'manage-media', 'manage-any-media', 'manage-own-media', 'create-media', 'download-media', 'delete-media', 'manage-media-directories', 'manage-own-media-directories', 'manage-any-media-directories', 'create-media-directories', 'edit-media-directories', 'delete-media-directories',
            'manage-languages', 'edit-languages',
            'manage-profile', 'edit-profile', 'change-password-profile',
        ];

        $roles = [];

        $permissions = array_merge($permissions, [
            ['name' => 'manage-bank-transfer-settings', 'module' => 'settings', 'label' => 'Manage Bank Transfer Settings'],
            ['name' => 'edit-bank-transfer-settings', 'module' => 'settings', 'label' => 'Edit Bank Transfer Settings'],
            ['name' => 'manage-bank-transfer-requests', 'module' => 'bank-transfer', 'label' => 'Manage Bank Transfer Requests'],
            ['name' => 'approve-bank-transfer-requests', 'module' => 'bank-transfer', 'label' => 'Approve Bank Transfer Requests'],
            ['name' => 'reject-bank-transfer-requests', 'module' => 'bank-transfer', 'label' => 'Reject Bank Transfer Requests'],
            ['name' => 'delete-bank-transfer-requests', 'module' => 'bank-transfer', 'label' => 'Delete Bank Transfer Requests'],
            ['name' => 'manage-plans', 'module' => 'plans', 'label' => 'Manage Plans'],
            ['name' => 'manage-any-plans', 'module' => 'plans', 'label' => 'Manage All Plans'],
            ['name' => 'manage-own-plans', 'module' => 'plans', 'label' => 'Manage Own Plans'],
            ['name' => 'view-plans', 'module' => 'plans', 'label' => 'View Plans'],
            ['name' => 'create-plans', 'module' => 'plans', 'label' => 'Create Plans'],
            ['name' => 'edit-plans', 'module' => 'plans', 'label' => 'Edit Plans'],
            ['name' => 'delete-plans', 'module' => 'plans', 'label' => 'Delete Plans'],
            ['name' => 'manage-coupons', 'module' => 'coupons', 'label' => 'Manage Coupons'],
            ['name' => 'manage-any-coupons', 'module' => 'coupons', 'label' => 'Manage All Coupons'],
            ['name' => 'manage-own-coupons', 'module' => 'coupons', 'label' => 'Manage Own Coupons'],
            ['name' => 'view-coupons', 'module' => 'coupons', 'label' => 'View Coupons'],
            ['name' => 'create-coupons', 'module' => 'coupons', 'label' => 'Create Coupons'],
            ['name' => 'edit-coupons', 'module' => 'coupons', 'label' => 'Edit Coupons'],
            ['name' => 'delete-coupons', 'module' => 'coupons', 'label' => 'Delete Coupons'],
            ['name' => 'manage-orders', 'module' => 'orders', 'label' => 'Manage Orders'],
        ]);

        $companyPermissions = array_merge($companyPermissions, [
            'manage-email-notification-settings',
            'manage-plans', 'manage-own-plans', 'view-plans',
            'manage-bank-transfer-requests', 'delete-bank-transfer-requests',
            'manage-orders',
        ]);

        $roles['superadmin'] = [
            'label' => 'Super Admin',
            'permissions' => [
                'manage-dashboard',
                'manage-users', 'manage-any-users', 'manage-own-users', 'create-users', 'edit-users', 'delete-users', 'change-password-users', 'toggle-status-users', 'impersonate-users', 'view-login-history',
                'manage-settings', 'edit-settings', 'manage-brand-settings', 'edit-brand-settings', 'manage-system-settings', 'edit-system-settings', 'manage-currency-settings', 'edit-currency-settings', 'manage-seo-settings', 'edit-seo-settings', 'manage-storage-settings', 'edit-storage-settings', 'manage-email-settings', 'edit-email-settings', 'test-email', 'manage-cache-settings', 'clear-cache', 'manage-cookie-settings', 'edit-cookie-settings',
                'manage-email-notification-settings', 'manage-email-templates', 'edit-email-templates',
                'manage-bank-transfer-settings', 'edit-bank-transfer-settings',
                'manage-plans', 'manage-any-plans', 'manage-own-plans', 'view-plans', 'create-plans', 'edit-plans', 'delete-plans',
                'manage-coupons', 'manage-any-coupons', 'manage-own-coupons', 'view-coupons', 'create-coupons', 'edit-coupons', 'delete-coupons',
                'manage-bank-transfer-requests', 'approve-bank-transfer-requests', 'reject-bank-transfer-requests', 'delete-bank-transfer-requests',
                'manage-orders',
                'manage-languages', 'edit-languages',
                'manage-media', 'manage-own-media', 'create-media', 'download-media', 'delete-media', 'manage-media-directories', 'manage-own-media-directories', 'create-media-directories', 'edit-media-directories', 'delete-media-directories',
                'manage-profile', 'edit-profile', 'change-password-profile',
            ]
        ];

        $roles['company'] = [
            'label' => 'Company',
            'permissions' => $companyPermissions,
        ];

        $roleCreatedBy = $superAdmin ? $superAdmin->id : $company->id;

        // Create permissions
        foreach ($permissions as $perm) {
            Permission::firstOrCreate(
                ['name' => $perm['name'], 'guard_name' => 'web'],
                [
                    'module' => $perm['module'],
                    'label' => $perm['label'],
                    'add_on' => 'general',
                    'created_at' => date('Y-m-d H:i:s'),
                    'updated_at' => date('Y-m-d H:i:s')
                ]
            );
        }

        // Create roles and assign permissions
        foreach ($roles as $roleName => $roleData) {
            $role = Role::firstOrCreate(
                ['name' => $roleName, 'guard_name' => 'web'],
                [
                    'label' => $roleData['label'],
                    'editable' => false,
                    'created_by' => $roleCreatedBy
                ]
            );

            // Get permission objects by name
            $permissionObjects = Permission::whereIn('name', $roleData['permissions'])->get();
            $role->givePermissionTo($permissionObjects);
        }

        if ($superAdmin) {
            // Assign super admin role
            $superAdmin->assignRole('superadmin');
        }

        // Assign company role
        $company->assignRole('company');

        // Make Company's role
        User::MakeRole($company->id);
    }
}
