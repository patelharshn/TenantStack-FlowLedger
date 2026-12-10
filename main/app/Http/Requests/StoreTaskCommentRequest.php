<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTaskCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'task_id' => 'required|integer|exists:tasks,id',
            'comment' => 'required|string|max:5000'
        ];
    }

    public function messages(): array
    {
        return [
            'task_id.required' => __('Task is required.'),
            'task_id.exists' => __('The selected task is invalid.'),
            'comment.required' => __('Comment is required.'),
            'comment.string' => __('Comment must be a valid string.'),
            'comment.max' => __('Comment must not exceed 5000 characters.')
        ];
    }
}
