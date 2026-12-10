<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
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
            'color' => ['nullable', 'string', 'max:20', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'owner_id' => 'nullable|integer|exists:users,id',
            'member_ids' => 'nullable|array',
            'member_ids.*' => 'integer|exists:users,id'
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('Project name is required.'),
            'name.string' => __('Project name must be a valid string.'),
            'name.max' => __('Project name must not exceed 255 characters.'),
            'description.string' => __('Description must be a valid string.'),
            'color.regex' => __('Please select a valid color.'),
            'start_date.date' => __('Please enter a valid start date.'),
            'end_date.date' => __('Please enter a valid end date.'),
            'end_date.after_or_equal' => __('End date must be on or after the start date.'),
            'owner_id.exists' => __('The selected owner is invalid.'),
            'member_ids.array' => __('Members must be a valid list.'),
            'member_ids.*.exists' => __('One of the selected members is invalid.')
        ];
    }
}
