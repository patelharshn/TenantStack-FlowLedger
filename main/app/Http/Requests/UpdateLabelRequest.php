<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLabelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'color' => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/']
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('Label name is required.'),
            'name.string' => __('Label name must be a valid string.'),
            'name.max' => __('Label name must not exceed 100 characters.'),
            'color.regex' => __('Please select a valid color.')
        ];
    }
}
