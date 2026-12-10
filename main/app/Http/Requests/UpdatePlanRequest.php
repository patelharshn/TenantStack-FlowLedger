<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'number_of_users' => 'required',
            'storage_limit' => 'required|integer|min:0|max:100',
            'max_projects' => 'nullable|integer|min:-1',
            'max_tasks' => 'nullable|integer|min:-1',
            'max_clients' => 'nullable|integer|min:-1',
            'max_invoices' => 'nullable|integer|min:-1',
            'status' => 'boolean',
            'free_plan' => 'boolean',
            'package_price_yearly' => 'required|numeric|min:0',
            'package_price_monthly' => 'required|numeric|min:0',
            'trial' => 'boolean',
            'trial_days' => 'required_if:trial,true|integer|min:0',
        ];
    }

    public function messages(): array
    {
        return [
            'max_projects.integer' => __('Max projects must be a valid number.'),
            'max_projects.min' => __('Max projects must be -1 (unlimited) or higher.'),
            'max_tasks.integer' => __('Max tasks must be a valid number.'),
            'max_tasks.min' => __('Max tasks must be -1 (unlimited) or higher.'),
            'max_clients.integer' => __('Max clients must be a valid number.'),
            'max_clients.min' => __('Max clients must be -1 (unlimited) or higher.'),
            'max_invoices.integer' => __('Max invoices must be a valid number.'),
            'max_invoices.min' => __('Max invoices must be -1 (unlimited) or higher.'),
        ];
    }
}
