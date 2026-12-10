<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RecordPaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'method' => 'required|in:cash,bank,manual',
            'amount' => 'required|numeric|min:0.01',
            'paid_at' => 'nullable|date',
            'reference' => 'nullable|string|max:255'
        ];
    }

    public function messages(): array
    {
        return [
            'method.required' => __('Payment method is required.'),
            'method.in' => __('Payment method must be cash, bank or manual.'),
            'amount.required' => __('Payment amount is required.'),
            'amount.numeric' => __('Payment amount must be a valid number.'),
            'amount.min' => __('Payment amount must be greater than zero.'),
            'paid_at.date' => __('Please enter a valid payment date.'),
            'reference.string' => __('Reference must be a valid string.'),
            'reference.max' => __('Reference must not exceed 255 characters.'),
        ];
    }
}
