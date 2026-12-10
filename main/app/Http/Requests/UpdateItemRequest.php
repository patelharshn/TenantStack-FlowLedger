<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateItemRequest extends FormRequest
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
            'unit_price' => 'required|numeric|min:0',
            'tax_id' => ['nullable', Rule::exists('taxes', 'id')->where('created_by', creatorId())],
            'unit' => 'nullable|string|max:50'
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('Item name is required.'),
            'name.string' => __('Item name must be a valid string.'),
            'name.max' => __('Item name must not exceed 255 characters.'),
            'description.string' => __('Description must be a valid string.'),
            'unit_price.required' => __('Unit price is required.'),
            'unit_price.numeric' => __('Unit price must be a valid number.'),
            'unit_price.min' => __('Unit price must be at least 0.'),
            'tax_id.exists' => __('The selected tax is invalid.'),
            'unit.string' => __('Unit must be a valid string.'),
            'unit.max' => __('Unit must not exceed 50 characters.'),
        ];
    }
}
