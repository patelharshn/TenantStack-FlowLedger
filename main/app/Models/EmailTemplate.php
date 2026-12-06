<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Auth;
use App\Mail\CommonEmailTemplate;

class EmailTemplate extends Model
{
    protected $fillable = [
        'name',
        'from',
        'module_name',
        'creator_id',
        'created_by',
    ];

    public function templateLangs()
    {
        return $this->hasMany(EmailTemplateLang::class, 'parent_id');
    }

    public static function sendEmailTemplate($emailTemplate, $mailTo, $obj, $user_id = null, $creator_id = null)
    {
        if (!empty($user_id)) {
            $usr = User::where('id', $user_id)->first();
        } else {
            $usr = Auth::user();
        }

        $mailTo = array_values($mailTo);
        $template = EmailTemplate::where('name', $emailTemplate)->first();
        if (!$template) {
            return [
                'is_success' => false,
                'error' => __('Mail not send, email not found'),
            ];
        }

        $lang = company_setting('defaultLanguage', $usr->id ?? null) ?? 'en';

        $content = EmailTemplateLang::where('parent_id', '=', $template->id)->where('lang', 'LIKE', $lang)->first();

        if ($content) {
            $content->from = $template->from;
        } else {
            return [
                'is_success' => false,
                'error' => __('Email template content not found'),
            ];
        }

        if (empty($content->content)) {
            return [
                'is_success' => false,
                'error' => __('Mail not send, email is empty'),
            ];
        }

        $content->content = self::replaceVariable($content->content, $obj);
        $content->subject = self::replaceVariable($content->subject, $obj);

        $companySettings = getCompanyAllSetting($user_id);
        if (!empty($companySettings['email_fromAddress'] ?? '')) {
            try {
                if (SetConfigEmail($user_id) == true) {
                    Mail::to($mailTo)->send(new CommonEmailTemplate($content, $user_id));
                } else {
                    $error = __('Something went wrong please try again ');
                }
            } catch (\Exception $e) {
                $error = $e->getMessage();
            }
        } else {
            $error = __('E-Mail has been not sent due to SMTP configuration');
        }

        if (isset($error)) {
            return [
                'is_success' => false,
                'error' => $error,
            ];
        }

        return [
            'is_success' => true,
            'error' => false,
        ];
    }

    public static function replaceVariable($content, $obj)
    {
        $values = [
            'app_name' => config('app.name'),
            'app_url' => config('app.url'),
            'company_name' => '-',
            'name' => '-',
            'email' => '-',
            'password' => '-',
        ];

        foreach ($obj as $key => $val) {
            $values[$key] = $val;
        }

        $values['app_name'] = config('app.name');
        $values['app_url'] = config('app.url');

        if (is_null($values['company_name']) || $values['company_name'] == '-') {
            $companySettings = getCompanyAllSetting();
            $values['company_name'] = $companySettings['company_name'] ?? '--';
        }

        foreach ($values as $key => $val) {
            if (is_scalar($val) || is_null($val)) {
                $content = str_replace('{' . $key . '}', (string) ($val ?? ''), $content);
            }
        }

        return $content;
    }
}
