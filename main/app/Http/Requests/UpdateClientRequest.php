<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'tax_no' => 'nullable|string|max:100',
            'currency' => 'nullable|string|max:10',
            'notes' => 'nullable|string',
            'status' => 'boolean'
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('Client name is required.'),
            'name.string' => __('Client name must be a valid string.'),
            'name.max' => __('Client name must not exceed 255 characters.'),
            'company.string' => __('Company must be a valid string.'),
            'company.max' => __('Company must not exceed 255 characters.'),
            'email.email' => __('Please enter a valid email address.'),
            'email.max' => __('Email must not exceed 255 characters.'),
            'phone.string' => __('Phone must be a valid string.'),
            'phone.max' => __('Phone must not exceed 50 characters.'),
            'address.string' => __('Address must be a valid string.'),
            'tax_no.string' => __('Tax number must be a valid string.'),
            'tax_no.max' => __('Tax number must not exceed 100 characters.'),
            'currency.string' => __('Currency must be a valid string.'),
            'currency.max' => __('Currency must not exceed 10 characters.'),
            'notes.string' => __('Notes must be a valid string.'),
        ];
    }
}
