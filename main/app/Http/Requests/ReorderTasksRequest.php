<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReorderTasksRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'task_list_id' => 'required|integer|exists:task_lists,id',
            'task_ids' => 'required|array',
            'task_ids.*' => 'integer|exists:tasks,id'
        ];
    }

    public function messages(): array
    {
        return [
            'task_list_id.required' => __('Task list is required.'),
            'task_list_id.exists' => __('The selected task list is invalid.'),
            'task_ids.required' => __('Task order is required.'),
            'task_ids.array' => __('Task order must be a valid list.')
        ];
    }
}
