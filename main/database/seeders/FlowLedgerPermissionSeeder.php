<?php

namespace Database\Seeders;

use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Artisan;

class FlowLedgerPermissionSeeder extends Seeder
{
    /**
     * Staff permissions (also used by User::MakeRole and for existing companies' staff roles).
     */
    public static function staffPermissions(): array
    {
        return [
            'manage-projects', 'manage-own-projects', 'view-projects',
            'manage-tasks', 'manage-own-tasks', 'view-tasks', 'create-tasks', 'edit-tasks',
            'complete-tasks', 'move-tasks',
            'manage-task-lists', 'view-task-lists',
            'manage-labels', 'view-labels',
            'manage-task-comments', 'view-task-comments', 'create-task-comments', 'edit-task-comments', 'delete-task-comments',
        ];
    }

    public function run()
    {
        Model::unguard();
        Artisan::call('cache:clear');

        $permission = [
            // Projects
            ['name' => 'manage-projects', 'module' => 'projects', 'label' => 'Manage Projects'],
            ['name' => 'manage-any-projects', 'module' => 'projects', 'label' => 'Manage All Projects'],
            ['name' => 'manage-own-projects', 'module' => 'projects', 'label' => 'Manage Own Projects'],
            ['name' => 'view-projects', 'module' => 'projects', 'label' => 'View Projects'],
            ['name' => 'create-projects', 'module' => 'projects', 'label' => 'Create Projects'],
            ['name' => 'edit-projects', 'module' => 'projects', 'label' => 'Edit Projects'],
            ['name' => 'delete-projects', 'module' => 'projects', 'label' => 'Delete Projects'],
            ['name' => 'archive-projects', 'module' => 'projects', 'label' => 'Archive Projects'],

            // Tasks
            ['name' => 'manage-tasks', 'module' => 'tasks', 'label' => 'Manage Tasks'],
            ['name' => 'manage-any-tasks', 'module' => 'tasks', 'label' => 'Manage All Tasks'],
            ['name' => 'manage-own-tasks', 'module' => 'tasks', 'label' => 'Manage Own Tasks'],
            ['name' => 'view-tasks', 'module' => 'tasks', 'label' => 'View Tasks'],
            ['name' => 'create-tasks', 'module' => 'tasks', 'label' => 'Create Tasks'],
            ['name' => 'edit-tasks', 'module' => 'tasks', 'label' => 'Edit Tasks'],
            ['name' => 'delete-tasks', 'module' => 'tasks', 'label' => 'Delete Tasks'],
            ['name' => 'assign-tasks', 'module' => 'tasks', 'label' => 'Assign Tasks'],
            ['name' => 'complete-tasks', 'module' => 'tasks', 'label' => 'Complete Tasks'],
            ['name' => 'move-tasks', 'module' => 'tasks', 'label' => 'Move Tasks'],

            // Task lists
            ['name' => 'manage-task-lists', 'module' => 'task-lists', 'label' => 'Manage Task Lists'],
            ['name' => 'view-task-lists', 'module' => 'task-lists', 'label' => 'View Task Lists'],
            ['name' => 'create-task-lists', 'module' => 'task-lists', 'label' => 'Create Task Lists'],
            ['name' => 'edit-task-lists', 'module' => 'task-lists', 'label' => 'Edit Task Lists'],
            ['name' => 'delete-task-lists', 'module' => 'task-lists', 'label' => 'Delete Task Lists'],

            // Labels
            ['name' => 'manage-labels', 'module' => 'labels', 'label' => 'Manage Labels'],
            ['name' => 'view-labels', 'module' => 'labels', 'label' => 'View Labels'],
            ['name' => 'create-labels', 'module' => 'labels', 'label' => 'Create Labels'],
            ['name' => 'edit-labels', 'module' => 'labels', 'label' => 'Edit Labels'],
            ['name' => 'delete-labels', 'module' => 'labels', 'label' => 'Delete Labels'],

            // Task comments
            ['name' => 'manage-task-comments', 'module' => 'task-comments', 'label' => 'Manage Task Comments'],
            ['name' => 'view-task-comments', 'module' => 'task-comments', 'label' => 'View Task Comments'],
            ['name' => 'create-task-comments', 'module' => 'task-comments', 'label' => 'Create Task Comments'],
            ['name' => 'edit-task-comments', 'module' => 'task-comments', 'label' => 'Edit Task Comments'],
            ['name' => 'delete-task-comments', 'module' => 'task-comments', 'label' => 'Delete Task Comments'],

            // Clients
            ['name' => 'manage-clients', 'module' => 'clients', 'label' => 'Manage Clients'],
            ['name' => 'create-clients', 'module' => 'clients', 'label' => 'Create Clients'],
            ['name' => 'edit-clients', 'module' => 'clients', 'label' => 'Edit Clients'],
            ['name' => 'delete-clients', 'module' => 'clients', 'label' => 'Delete Clients'],

            // Items
            ['name' => 'manage-items', 'module' => 'items', 'label' => 'Manage Items'],
            ['name' => 'create-items', 'module' => 'items', 'label' => 'Create Items'],
            ['name' => 'edit-items', 'module' => 'items', 'label' => 'Edit Items'],
            ['name' => 'delete-items', 'module' => 'items', 'label' => 'Delete Items'],

            // Taxes
            ['name' => 'manage-taxes', 'module' => 'taxes', 'label' => 'Manage Taxes'],
            ['name' => 'create-taxes', 'module' => 'taxes', 'label' => 'Create Taxes'],
            ['name' => 'edit-taxes', 'module' => 'taxes', 'label' => 'Edit Taxes'],
            ['name' => 'delete-taxes', 'module' => 'taxes', 'label' => 'Delete Taxes'],

            // Invoices
            ['name' => 'manage-invoices', 'module' => 'invoices', 'label' => 'Manage Invoices'],
            ['name' => 'manage-any-invoices', 'module' => 'invoices', 'label' => 'Manage All Invoices'],
            ['name' => 'manage-own-invoices', 'module' => 'invoices', 'label' => 'Manage Own Invoices'],
            ['name' => 'view-invoices', 'module' => 'invoices', 'label' => 'View Invoices'],
            ['name' => 'create-invoices', 'module' => 'invoices', 'label' => 'Create Invoices'],
            ['name' => 'edit-invoices', 'module' => 'invoices', 'label' => 'Edit Invoices'],
            ['name' => 'delete-invoices', 'module' => 'invoices', 'label' => 'Delete Invoices'],
            ['name' => 'send-invoices', 'module' => 'invoices', 'label' => 'Send Invoices'],
            ['name' => 'record-payments', 'module' => 'invoices', 'label' => 'Record Payments'],
            ['name' => 'download-invoices', 'module' => 'invoices', 'label' => 'Download Invoices'],
            ['name' => 'convert-quotes', 'module' => 'invoices', 'label' => 'Convert Quotes'],

            // Quotes
            ['name' => 'manage-quotes', 'module' => 'quotes', 'label' => 'Manage Quotes'],
            ['name' => 'manage-any-quotes', 'module' => 'quotes', 'label' => 'Manage All Quotes'],
            ['name' => 'manage-own-quotes', 'module' => 'quotes', 'label' => 'Manage Own Quotes'],
            ['name' => 'view-quotes', 'module' => 'quotes', 'label' => 'View Quotes'],
            ['name' => 'create-quotes', 'module' => 'quotes', 'label' => 'Create Quotes'],
            ['name' => 'edit-quotes', 'module' => 'quotes', 'label' => 'Edit Quotes'],
            ['name' => 'delete-quotes', 'module' => 'quotes', 'label' => 'Delete Quotes'],
            ['name' => 'send-quotes', 'module' => 'quotes', 'label' => 'Send Quotes'],
            ['name' => 'download-quotes', 'module' => 'quotes', 'label' => 'Download Quotes'],

            // Recurring invoices
            ['name' => 'manage-recurring-invoices', 'module' => 'recurring-invoices', 'label' => 'Manage Recurring Invoices'],
            ['name' => 'create-recurring-invoices', 'module' => 'recurring-invoices', 'label' => 'Create Recurring Invoices'],
            ['name' => 'edit-recurring-invoices', 'module' => 'recurring-invoices', 'label' => 'Edit Recurring Invoices'],
            ['name' => 'delete-recurring-invoices', 'module' => 'recurring-invoices', 'label' => 'Delete Recurring Invoices'],

            // Invoice settings
            ['name' => 'manage-invoice-settings', 'module' => 'invoice-settings', 'label' => 'Manage Invoice Settings'],
        ];

        $companyRole = Role::where('name', 'company')->get();
        $staffRoles = Role::where('name', 'staff')->get();
        $staffNames = self::staffPermissions();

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

            foreach ($companyRole as $role) {
                if (!$role->hasPermissionTo($permission_obj)) {
                    $role->givePermissionTo($permission_obj);
                }
            }

            if (in_array($perm['name'], $staffNames)) {
                foreach ($staffRoles as $role) {
                    if (!$role->hasPermissionTo($permission_obj)) {
                        $role->givePermissionTo($permission_obj);
                    }
                }
            }
        }
    }
}
