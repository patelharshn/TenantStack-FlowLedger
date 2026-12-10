<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id' => ['required', Rule::exists('clients', 'id')->where('created_by', creatorId())],
            'issue_date' => 'required|date',
            'due_date' => 'nullable|date|after_or_equal:issue_date',
            'discount_type' => 'nullable|in:fixed,percent',
            'discount_value' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'terms' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.item_id' => ['nullable', Rule::exists('items', 'id')->where('created_by', creatorId())],
            'items.*.description' => 'required|string|max:500',
            'items.*.qty' => 'required|numeric|min:0.01',
            'items.*.price' => 'required|numeric|min:0',
            'items.*.tax_id' => ['nullable', Rule::exists('taxes', 'id')->where('created_by', creatorId())],
        ];
    }

    public function messages(): array
    {
        return [
            'client_id.required' => __('Client is required.'),
            'client_id.exists' => __('The selected client is invalid.'),
            'issue_date.required' => __('Issue date is required.'),
            'issue_date.date' => __('Please enter a valid issue date.'),
            'due_date.date' => __('Please enter a valid due date.'),
            'due_date.after_or_equal' => __('The due date must be on or after the issue date.'),
            'discount_type.in' => __('Discount type must be fixed or percent.'),
            'discount_value.numeric' => __('Discount must be a valid number.'),
            'discount_value.min' => __('Discount must be at least 0.'),
            'notes.string' => __('Notes must be a valid string.'),
            'terms.string' => __('Terms must be a valid string.'),
            'items.required' => __('At least one line item is required.'),
            'items.array' => __('Line items must be a valid list.'),
            'items.min' => __('At least one line item is required.'),
            'items.*.item_id.exists' => __('The selected item is invalid.'),
            'items.*.description.required' => __('Line item description is required.'),
            'items.*.description.max' => __('Line item description must not exceed 500 characters.'),
            'items.*.qty.required' => __('Line item quantity is required.'),
            'items.*.qty.numeric' => __('Line item quantity must be a valid number.'),
            'items.*.qty.min' => __('Line item quantity must be greater than 0.'),
            'items.*.price.required' => __('Line item price is required.'),
            'items.*.price.numeric' => __('Line item price must be a valid number.'),
            'items.*.price.min' => __('Line item price must be at least 0.'),
            'items.*.tax_id.exists' => __('The selected tax is invalid.'),
        ];
    }
}
