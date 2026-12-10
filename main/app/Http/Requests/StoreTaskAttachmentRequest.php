<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTaskAttachmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'media_id' => 'required|integer|exists:media,id'
        ];
    }

    public function messages(): array
    {
        return [
            'media_id.required' => __('Please select a file to attach.'),
            'media_id.exists' => __('The selected file is invalid.')
        ];
    }
}
