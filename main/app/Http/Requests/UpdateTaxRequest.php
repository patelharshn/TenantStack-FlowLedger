<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTaxRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'rate' => 'required|numeric|min:0|max:100',
            'type' => 'nullable|in:percent',
            'is_default' => 'boolean'
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('Tax name is required.'),
            'name.string' => __('Tax name must be a valid string.'),
            'name.max' => __('Tax name must not exceed 255 characters.'),
            'rate.required' => __('Tax rate is required.'),
            'rate.numeric' => __('Tax rate must be a valid number.'),
            'rate.min' => __('Tax rate must be at least 0.'),
            'rate.max' => __('Tax rate must not exceed 100.'),
            'type.in' => __('Tax type must be percent.'),
        ];
    }
}
