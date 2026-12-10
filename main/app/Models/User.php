<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Permission\Models\Permission as ModelsPermission;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Str;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasRoles, HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
            'name',
            'email',
            'mobile_no',
            'email_verified_at',
            'password',
            'type',
            'avatar',
            'lang',
            'active_plan',
            'plan_expire_date',
            'is_trial_done',
            'total_user',
            'storage_limit',
            'commission_amount',
            'is_disable',
            'is_enable_login',
            'creator_id',
            'created_by',
            'slug',
            'theme_mode',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_trial_done' => 'integer',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($user) {
            if (empty($user->slug)) {
                $user->slug = static::generateUniqueSlug($user->name);
            }
        });
    }

    public static function generateUniqueSlug($name)
    {
        $slug = Str::slug($name);
        $originalSlug = $slug;
        $counter = 1;

        while (static::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    public  $not_emp_type = [
        'superadmin',
        'company',
        'client',
        'vendor',
        'doctor',
        'student',
        'parent'
    ];

    public function scopeEmp($query, $additionalTypes = [], $includeTypes = [])
    {
        $excludeTypes = array_diff(array_merge($this->not_emp_type, $additionalTypes), $includeTypes);
        return $query->whereNotIn('type', $excludeTypes);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public static function CompanySetting($user_id)
    {
        $company_settings = [
            // Brand Settings
            'logo_light' => admin_setting('logo_light'),
            'logo_dark' => admin_setting('logo_dark'),
            'favicon' => admin_setting('favicon'),
            'titleText' => admin_setting('titleText'),
            'footerText' => admin_setting('footerText'),
            'sidebarVariant' => admin_setting('sidebarVariant'),
            'sidebarStyle' => admin_setting('sidebarStyle'),
            'layoutDirection' => admin_setting('layoutDirection'),
            'themeMode' => admin_setting('themeMode'),
            'themeColor' => admin_setting('themeColor'),
            'customColor' => admin_setting('customColor'),

            // System Settings
            'defaultLanguage' => admin_setting('defaultLanguage'),
            'dateFormat' => admin_setting('dateFormat'),
            'timeFormat' => admin_setting('timeFormat'),
            'calendarStartDay' => admin_setting('calendarStartDay'),
            'enableRegistration' => admin_setting('enableRegistration') === 'on' ? 'on' : 'off',
            'enableEmailVerification' => admin_setting('enableEmailVerification') === 'on' ? 'on' : 'off',
            'termsConditionsUrl' =>admin_setting('termsConditionsUrl'),

            // Currency Settings
            'defaultCurrency' => admin_setting('defaultCurrency'),
            'currencySymbol' => admin_setting('currencySymbol'),
            'currency_format' => admin_setting('currency_format'),
            'decimalFormat' => admin_setting('decimalFormat'),
            'decimalSeparator' => admin_setting('decimalSeparator'),
            'thousandsSeparator' => admin_setting('thousandsSeparator'),
            'floatNumber' => admin_setting('floatNumber'),
            'currencySymbolSpace' => admin_setting('currencySymbolSpace'),
            'currencySymbolPosition' => admin_setting('currencySymbolPosition'),

            // Invoice Settings
            'invoice_prefix' => admin_setting('invoice_prefix') ?: 'INV-',
            'quote_prefix' => admin_setting('quote_prefix') ?: 'QUO-',
            'invoice_next_number' => admin_setting('invoice_next_number') ?: '1',
            'quote_next_number' => admin_setting('quote_next_number') ?: '1',
            'invoice_default_due_days' => admin_setting('invoice_default_due_days') ?: '30',
            'invoice_default_terms' => admin_setting('invoice_default_terms') ?: 'Payment is due within the number of days stated on the invoice.',
            'invoice_payment_methods' => admin_setting('invoice_payment_methods') ?: '',
        ];
        foreach($company_settings as $key => $value){
            if (!company_setting($key,$user_id)) {
                setSetting($key, $value, $user_id);
            }
        }

        // Default tax for the company's invoices
        if (\Illuminate\Support\Facades\Schema::hasTable('taxes') && !\App\Models\Tax::where('created_by', $user_id)->exists()) {
            $tax = \App\Models\Tax::create([
                'name' => 'No Tax',
                'rate' => 0,
                'type' => 'percent',
                'is_default' => true,
                'creator_id' => $user_id,
                'created_by' => $user_id,
            ]);
            setSetting('invoice_default_tax', $tax->id, $user_id);
        }

        // Starter task labels for the company
        if (\Illuminate\Support\Facades\Schema::hasTable('labels') && !\App\Models\Label::where('created_by', $user_id)->exists()) {
            foreach ([['Bug', '#ef4444'], ['Feature', '#3b82f6'], ['Improvement', '#10b981'], ['Urgent', '#f59e0b']] as $label) {
                \App\Models\Label::create([
                    'name' => $label[0],
                    'color' => $label[1],
                    'creator_id' => $user_id,
                    'created_by' => $user_id,
                ]);
            }
        }
    }

    public static function MakeRole($userId)
    {
        // Create staff role
        $staffRole = Role::where('name','staff')->where('created_by',$userId)->where('guard_name','web')->first();
        if(empty($staffRole))
        {
            $staffRole                   = new Role();
            $staffRole->name             = 'staff';
            $staffRole->guard_name       = 'web';
            $staffRole->label            = 'Staff';
            $staffRole->editable         = false;
            $staffRole->created_by       = $userId;
            $staffRole->save();

            $permissions = ModelsPermission::whereIn('name', [
                'manage-dashboard',
                'manage-media',
                'manage-own-media',
                'create-media',
                'download-media',
                'delete-media',
                'manage-media-directories',
                'manage-own-media-directories',
                'create-media-directories',
                'edit-media-directories',
                'delete-media-directories',
                'manage-profile',
                'edit-profile',
                'change-password-profile',
            ])->get();

            $permissions = $permissions->merge(
                ModelsPermission::whereIn('name', \Database\Seeders\FlowLedgerPermissionSeeder::staffPermissions())->get()
            );

            $staffRole->givePermissionTo($permissions);
        }
    }
}
