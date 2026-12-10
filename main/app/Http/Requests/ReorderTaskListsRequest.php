<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReorderTaskListsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'project_id' => 'required|integer|exists:projects,id',
            'list_ids' => 'required|array',
            'list_ids.*' => 'integer|exists:task_lists,id'
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required' => __('Project is required.'),
            'project_id.exists' => __('The selected project is invalid.'),
            'list_ids.required' => __('List order is required.'),
            'list_ids.array' => __('List order must be a valid list.')
        ];
    }
}
