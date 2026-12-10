<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'project_id' => 'required|integer|exists:projects,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'task_list_id' => 'required|integer|exists:task_lists,id',
            'priority' => 'required|in:low,medium,high,urgent',
            'due_date' => 'nullable|date',
            'assigned_to' => 'nullable|integer|exists:users,id',
            'label_ids' => 'nullable|array',
            'label_ids.*' => 'integer|exists:labels,id'
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required' => __('Project is required.'),
            'project_id.exists' => __('The selected project is invalid.'),
            'title.required' => __('Task title is required.'),
            'title.string' => __('Task title must be a valid string.'),
            'title.max' => __('Task title must not exceed 255 characters.'),
            'description.string' => __('Description must be a valid string.'),
            'task_list_id.required' => __('Task list is required.'),
            'task_list_id.exists' => __('The selected task list is invalid.'),
            'priority.required' => __('Priority is required.'),
            'priority.in' => __('Priority must be low, medium, high, or urgent.'),
            'due_date.date' => __('Please enter a valid due date.'),
            'assigned_to.exists' => __('The selected assignee is invalid.'),
            'label_ids.array' => __('Labels must be a valid list.'),
            'label_ids.*.exists' => __('One of the selected labels is invalid.')
        ];
    }
}
