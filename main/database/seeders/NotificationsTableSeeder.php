<?php

namespace Database\Seeders;

use App\Models\Notification;
use Illuminate\Database\Seeder;

class NotificationsTableSeeder extends Seeder
{
    public function run(): void
    {
        $notifications = [
            'New User',
            'Invoice Sent',
            'Payment Received',
            'Payment Reminder',
        ];

        $permissions = [
            'manage-users',
            'send-invoices',
            'record-payments',
            'send-invoices',
        ];

        foreach ($notifications as $key => $n) {
            $exists = Notification::where('action', $n)->where('type', 'mail')->where('module', 'general')->exists();
            if (!$exists) {
                $new = new Notification();
                $new->action = $n;
                $new->status = 'on';
                $new->permissions = $permissions[$key];
                $new->module = 'general';
                $new->type = 'mail';
                $new->save();
            }
        }
    }
}
