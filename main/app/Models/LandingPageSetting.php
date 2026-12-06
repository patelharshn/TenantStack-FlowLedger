<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class LandingPageSetting extends Model
{
    public const STORAGE_KEY = 'landing_page';

    protected $fillable = [
        'key',
        'value',
    ];

    /**
     * Retrieve all landing page settings decoded from the JSON record.
     */
    public static function getAllSettings(): array
    {
        try {
            if (!Schema::hasTable('landing_page_settings')) {
                return [];
            }

            return Cache::rememberForever('landing_page_settings', function () {
                $record = static::where('key', self::STORAGE_KEY)->first();

                if ($record && is_string($record->value)) {
                    $decoded = json_decode($record->value, true);
                    if (is_array($decoded)) {
                        return $decoded;
                    }
                }

                // Fallback for any legacy row-per-key entries
                return static::where('key', '!=', self::STORAGE_KEY)
                    ->pluck('value', 'key')
                    ->toArray();
            });
        } catch (\Throwable $e) {
            return [];
        }
    }

    /**
     * Store the full landing page settings array as a single JSON payload.
     */
    public static function saveAllSettings(array $settings): void
    {
        static::updateOrCreate(
            ['key' => self::STORAGE_KEY],
            ['value' => json_encode($settings, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]
        );

        Cache::forget('landing_page_settings');
    }
}
