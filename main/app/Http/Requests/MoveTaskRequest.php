<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MoveTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'task_list_id' => 'required|integer|exists:task_lists,id'
        ];
    }

    public function messages(): array
    {
        return [
            'task_list_id.required' => __('Task list is required.'),
            'task_list_id.exists' => __('The selected task list is invalid.')
        ];
    }
}
