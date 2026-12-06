<?php

namespace Database\Seeders;

use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Artisan;

class StripePermissionSeeder extends Seeder
{
    public function run()
    {
        Model::unguard();
        Artisan::call('cache:clear');

        $permission = [
            ['name' => 'edit-stripe-settings', 'module' => 'stripe', 'label' => 'Edit Stripe Settings'],
            ['name' => 'manage-stripe-settings', 'module' => 'stripe', 'label' => 'Manage Stripe Settings'],
        ];

        $roles = Role::where('name', 'superadmin')->get();


        foreach ($permission as $perm) {
            $permission_obj = Permission::firstOrCreate(
                ['name' => $perm['name'], 'guard_name' => 'web'],
                [
                    'module' => $perm['module'],
                    'label' => $perm['label'],
                    'add_on' => 'general',
                    'created_at' => now(),
                    'updated_at' => now()
                ]
            );

            foreach ($roles as $role) {
                if (!$role->hasPermissionTo($permission_obj)) {
                    $role->givePermissionTo($permission_obj);
                }
            }

        }
    }
}