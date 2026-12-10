<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        (new PermissionRoleSeeder())->run();
        (new DefultSetting())->run();
        (new LandingPageSettingSeeder())->run();

        (new EmailTemplatesSeeder())->run();
        (new NotificationsTableSeeder())->run();

        (new StripePermissionSeeder())->run();
        (new PaypalPermissionSeeder())->run();
        (new FlowLedgerPermissionSeeder())->run();

        $userId = User::where('email', 'company@example.com')->first()->id;
        User::CompanySetting($userId);

        if(config('app.run_demo_seeder'))
        {
            (new DemoStaffSeeder())->run($userId);
            (new DemoLoginHistorySeeder())->run($userId);
        }
    }
}
