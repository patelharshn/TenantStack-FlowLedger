<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use App\Models\User;
use Inertia\Inertia;

class InstallerController extends Controller
{
    public function welcome()
    {
        return Inertia::render('Installer/Welcome');
    }

    public function requirements()
    {
        $requirements = $this->checkRequirements();
        return Inertia::render('Installer/Requirements', compact('requirements'));
    }

    public function permissions()
    {
        $permissions = $this->checkPermissions();
        return Inertia::render('Installer/Permissions', compact('permissions'));
    }

    public function environment()
    {
        $timezones = \DateTimeZone::listIdentifiers();
        return Inertia::render('Installer/Environment', compact('timezones'));
    }

    public function environmentStore(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'app_name' => 'required|string|max:255',
                'app_url' => 'required|url',
                'app_timezone' => 'required|string|timezone',
                'db_connection' => 'required|string',
                'db_host' => 'required_unless:db_connection,sqlite|string',
                'db_port' => 'required_unless:db_connection,sqlite|numeric',
                'db_database' => 'required|string',
                'db_username' => 'required_unless:db_connection,sqlite|string',
                'db_password' => 'nullable|string',
            ], [
                'app_name.required' => __('Application name is required.'),
                'app_name.string' => __('Application name must be a valid string.'),
                'app_name.max' => __('Application name must not exceed 255 characters.'),
                'app_url.required' => __('Application URL is required.'),
                'app_url.url' => __('Please enter a valid application URL.'),
                'app_timezone.required' => __('Timezone is required.'),
                'app_timezone.timezone' => __('Please select a valid timezone.'),
                'db_connection.required' => __('Database connection type is required.'),
                'db_connection.string' => __('Database connection must be a valid string.'),
                'db_host.required_unless' => __('Database host is required for non-SQLite connections.'),
                'db_host.string' => __('Database host must be a valid string.'),
                'db_port.required_unless' => __('Database port is required for non-SQLite connections.'),
                'db_port.numeric' => __('Database port must be a valid number.'),
                'db_database.required' => __('Database name is required.'),
                'db_database.string' => __('Database name must be a valid string.'),
                'db_username.required_unless' => __('Database username is required for non-SQLite connections.'),
                'db_username.string' => __('Database username must be a valid string.'),
                'db_password.string' => __('Database password must be a valid string.'),
            ]);

            if ($validator->fails()) {
                return back()->withErrors($validator)->withInput();
            }

            $data = $validator->validated();

            // Test database connection before saving
            if ($data['db_connection'] !== 'sqlite') {
                $this->testDatabaseConnection($data);
            }

            $this->createEnvFile($data);

            return Inertia::location(route('installer.database'));
        } catch (\Exception $e) {
            return back()->withErrors(['database' => $e->getMessage()])->withInput();
        }
    }

    public function database()
    {
        return Inertia::render('Installer/Database');
    }

    public function databaseStore(Request $request)
    {
        $productType = 'saas';

        try {
            // Test database connection first
            DB::connection()->getPdo();
        } catch (\Exception $e) {
            return back()->withErrors(['database' => 'Database connection failed. Please check your database credentials.']);
        }

        try {
            // Handle foreign key constraints based on database type
            $dbType = config('database.default');
            if ($dbType === 'mysql') {
                DB::statement('SET FOREIGN_KEY_CHECKS=0');
            }

            // Drop all tables if they exist
            Artisan::call('migrate:fresh', ['--force' => true]);

            if ($dbType === 'mysql') {
                DB::statement('SET FOREIGN_KEY_CHECKS=1');
            }

            config(['app.product_type' => $productType]);
            Artisan::call('db:seed', ['--force' => true]);

            $adminId = User::where('type', 'superadmin')->value('id');
            if ($adminId) {
                setSetting('product_type', $productType, $adminId);
            }

            Cache::forget('admin_settings');
            Cache::forget('admin_settings_public');
            Cache::forget('company_user_theme');

            $this->ensureStorageLink();

            return redirect()->route('installer.final');
        } catch (\Exception $e) {
            \Log::error('Database setup failed: ' . $e->getMessage());
            return back()->withErrors(['database' => __('Database setup failed: ') . $e->getMessage()]);
        }
    }

    public function final()
    {
        $this->createInstalledFile();

        $credentials = [
            'superadmin' => [
                'email' => 'superadmin@example.com',
                'password' => '1234',
            ],
            'company' => [
                'email' => 'company@example.com',
                'password' => '1234',
            ],
        ];

        return Inertia::render('Installer/Final', compact('credentials'));
    }

    /**
     * Create the public/storage link so uploaded files are reachable.
     * A failure is logged and never stops the installation.
     */
    private function ensureStorageLink()
    {
        try {
            File::ensureDirectoryExists(storage_path('app/public'));

            $link = public_path('storage');

            // A broken link (for example copied from another server) must be replaced
            if (is_link($link) && !file_exists($link)) {
                @unlink($link);
            }

            if (!file_exists($link) && !is_link($link)) {
                Artisan::call('storage:link');
            }
        } catch (\Throwable $e) {
            \Log::warning('Storage link could not be created: ' . $e->getMessage());
        }
    }

    private function checkRequirements()
    {
        return [
            'php' => [
                'name' => 'PHP Version (>= 8.2)',
                'check' => version_compare(PHP_VERSION, '8.2.0', '>='),
                'current' => PHP_VERSION
            ],
            'extensions' => [
                'openssl' => [
                    'name' => 'OpenSSL Extension',
                    'check' => extension_loaded('openssl')
                ],
                'pdo' => [
                    'name' => 'PDO Extension',
                    'check' => extension_loaded('pdo')
                ],
                'mbstring' => [
                    'name' => 'Mbstring Extension',
                    'check' => extension_loaded('mbstring')
                ],
                'tokenizer' => [
                    'name' => 'Tokenizer Extension',
                    'check' => extension_loaded('tokenizer')
                ],
                'xml' => [
                    'name' => 'XML Extension',
                    'check' => extension_loaded('xml')
                ],
                'ctype' => [
                    'name' => 'Ctype Extension',
                    'check' => extension_loaded('ctype')
                ],
                'json' => [
                    'name' => 'JSON Extension',
                    'check' => extension_loaded('json')
                ],
                'curl' => [
                    'name' => 'cURL Extension',
                    'check' => extension_loaded('curl')
                ],
                'zip' => [
                    'name' => 'Zip Extension',
                    'check' => extension_loaded('zip')
                ]
            ]
        ];
    }

    private function checkPermissions()
    {
        $paths = [
            'storage/app' => storage_path('app'),
            'storage/framework' => storage_path('framework'),
            'storage/logs' => storage_path('logs'),
            'bootstrap/cache' => base_path('bootstrap/cache'),
        ];

        $permissions = [];
        foreach ($paths as $name => $path) {
            $permissions[$name] = [
                'name' => $name,
                'path' => $path,
                'check' => is_writable($path)
            ];
        }

        return $permissions;
    }

    private function envValue($value): string
    {
        $value = (string) ($value ?? '');
        return '"' . str_replace(['\\', '"', '$'], ['\\\\', '\\"', '\\$'], $value) . '"';
    }

    private function createEnvFile($data)
    {
        $appKey = config('app.key');
        if (empty($appKey)) {
            $appKey = 'base64:' . base64_encode(\Illuminate\Encryption\Encrypter::generateKey(config('app.cipher')));
        }

        $envContent = "APP_NAME=" . $this->envValue($data['app_name']) . "\n";
        $envContent .= "APP_ENV=production\n";
        $envContent .= "APP_KEY=" . $appKey . "\n";
        $envContent .= "APP_DEBUG=false\n";
        $envContent .= "APP_TIMEZONE={$data['app_timezone']}\n";
        $envContent .= "APP_URL=" . $this->envValue(rtrim($data['app_url'], '/')) . "\n\n";

        $envContent .= "APP_LOCALE=en\n";
        $envContent .= "APP_FALLBACK_LOCALE=en\n";
        $envContent .= "APP_FAKER_LOCALE=en_US\n\n";

        $envContent .= "LOG_CHANNEL=stack\n";
        $envContent .= "LOG_LEVEL=error\n\n";

        $envContent .= "DB_CONNECTION={$data['db_connection']}\n";
        if ($data['db_connection'] !== 'sqlite') {
            $envContent .= "DB_HOST=" . $this->envValue($data['db_host']) . "\n";
            $envContent .= "DB_PORT=" . $this->envValue($data['db_port']) . "\n";
            $envContent .= "DB_USERNAME=" . $this->envValue($data['db_username']) . "\n";
            $envContent .= "DB_PASSWORD=" . $this->envValue($data['db_password'] ?? '') . "\n";
        }
        $envContent .= "DB_DATABASE=" . $this->envValue($data['db_database']) . "\n\n";

        $envContent .= "SESSION_DRIVER=file\n";
        $envContent .= "SESSION_LIFETIME=120\n";
        $envContent .= "CACHE_DRIVER=file\n";
        $envContent .= "CACHE_STORE=file\n";
        $envContent .= "QUEUE_CONNECTION=database\n\n";

        $envContent .= "MAIL_MAILER=log\n";
        $envContent .= "MAIL_FROM_ADDRESS=\"noreply@example.com\"\n";
        $envContent .= "MAIL_FROM_NAME=\"\${APP_NAME}\"\n\n";

        $envContent .= "VITE_APP_NAME=\"\${APP_NAME}\"\n";

        if (File::put(base_path('.env'), $envContent) === false) {
            throw new \Exception(__('Unable to write the .env file. Please check file permissions.'));
        }

        // Clear config cache and reload environment
        try {
            Artisan::call('config:clear');
            Artisan::call('route:clear');
        } catch (\Exception $e) {
            // Ignore cache clear errors during installation
        }
    }

    private function testDatabaseConnection($data)
    {
        try {
            $pdo = new \PDO(
                $data['db_connection'] . ':host=' . $data['db_host'] . ';port=' . $data['db_port'] . ';dbname=' . $data['db_database'],
                $data['db_username'],
                $data['db_password'],
                [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]
            );
            $pdo = null;
        } catch (\PDOException $e) {
            throw new \Exception('Database connection failed: ' . $e->getMessage());
        }
    }

    private function createInstalledFile()
    {
        File::put(storage_path('installed'), 'install ' . date('Y-m-d H:i:s'));
    }
}
