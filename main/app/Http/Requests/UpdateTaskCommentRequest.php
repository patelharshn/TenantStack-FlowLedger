<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTaskCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'comment' => 'required|string|max:5000'
        ];
    }

    public function messages(): array
    {
        return [
            'comment.required' => __('Comment is required.'),
            'comment.string' => __('Comment must be a valid string.'),
            'comment.max' => __('Comment must not exceed 5000 characters.')
        ];
    }
}
