<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DemoStaffSeeder extends Seeder
{
    public function run($userId)
    {
        $users = [
            ['name' => 'John Smith', 'email' => 'john.smith@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'Michael Brown', 'email' => 'michael.brown@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'David Wilson', 'email' => 'david.wilson@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'Robert Taylor', 'email' => 'robert.taylor@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'James Garcia', 'email' => 'james.garcia@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'Christopher Lee', 'email' => 'christopher.lee@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'Daniel Thompson', 'email' => 'daniel.thompson@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'Matthew Clark', 'email' => 'matthew.clark@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'Anthony Walker', 'email' => 'anthony.walker@company.com', 'type' => 'staff', 'role' => 'staff'],
            ['name' => 'Mark Allen', 'email' => 'mark.allen@company.com', 'type' => 'staff', 'role' => 'staff'],
        ];

        foreach ($users as $index => $userData) {
            $user = User::create([
                'name' => $userData['name'],
                'email' => $userData['email'],
                'email_verified_at' => now(),
                'password' => Hash::make('1234'),
                'mobile_no' => '+1' . sprintf('%010d', 2000000000 + $index),
                'type' => $userData['type'],
                'creator_id' => $userId,
                'created_by' => $userId,
            ]);

            $user->assignRole($userData['role']);
        }
    }
}