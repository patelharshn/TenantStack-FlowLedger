<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class ShowAppVersion extends Command
{
    protected $signature = 'app:version';
    protected $description = 'Show the installed product version and server details for support';

    public function handle()
    {
        $installedPath = storage_path('installed');
        $lastUpdate = '-';

        if (File::exists($installedPath)) {
            $lines = array_filter(array_map('trim', explode("\n", File::get($installedPath))));
            $lastUpdate = end($lines) ?: '-';
        }

        try {
            $database = DB::connection()->getDriverName() . ' ' . DB::connection()->selectOne('select version() as version')->version;
        } catch (\Throwable $e) {
            $database = 'not connected';
        }

        $this->table(['Item', 'Value'], [
            ['Product', config('version.name')],
            ['Version', config('version.version')],
            ['Release date', config('version.release_date')],
            ['Last install/update', $lastUpdate],
            ['Laravel', app()->version()],
            ['PHP', PHP_VERSION],
            ['Database', $database],
            ['Environment', config('app.env')],
        ]);

        return Command::SUCCESS;
    }
}
