<?php

namespace Database\Seeders;

use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Artisan;

class PaypalPermissionSeeder extends Seeder
{
    public function run()
    {
        Model::unguard();
        Artisan::call('cache:clear');

        $permission = [
            ['name' => 'edit-paypal-settings', 'module' => 'paypal', 'label' => 'Edit PayPal Settings'],
            ['name' => 'manage-paypal-settings', 'module' => 'paypal', 'label' => 'Manage PayPal Settings'],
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