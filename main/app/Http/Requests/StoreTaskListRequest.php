<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTaskListRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'project_id' => 'required|integer|exists:projects,id',
            'name' => 'required|string|max:255',
            'is_done' => 'boolean'
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required' => __('Project is required.'),
            'project_id.exists' => __('The selected project is invalid.'),
            'name.required' => __('List name is required.'),
            'name.string' => __('List name must be a valid string.'),
            'name.max' => __('List name must not exceed 255 characters.')
        ];
    }
}
