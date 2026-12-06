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
        ];

        $permissions = [
            'manage-users',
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
