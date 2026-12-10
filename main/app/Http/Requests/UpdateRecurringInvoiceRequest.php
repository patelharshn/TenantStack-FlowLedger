<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRecurringInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_id' => ['required', Rule::exists('clients', 'id')->where('created_by', creatorId())],
            'frequency' => 'required|in:weekly,monthly,quarterly,yearly',
            'next_run_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:next_run_date',
            'auto_send' => 'boolean',
            'status' => 'nullable|in:active,paused',
            'due_days' => 'nullable|integer|min:0|max:365',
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
            'frequency.required' => __('Frequency is required.'),
            'frequency.in' => __('Frequency must be weekly, monthly, quarterly or yearly.'),
            'next_run_date.required' => __('Next run date is required.'),
            'next_run_date.date' => __('Please enter a valid next run date.'),
            'end_date.date' => __('Please enter a valid end date.'),
            'end_date.after_or_equal' => __('The end date must be on or after the next run date.'),
            'status.in' => __('Status must be active or paused.'),
            'due_days.integer' => __('Due days must be a valid number.'),
            'due_days.min' => __('Due days must be at least 0.'),
            'due_days.max' => __('Due days must not exceed 365.'),
            'discount_type.in' => __('Discount type must be fixed or percent.'),
            'discount_value.numeric' => __('Discount must be a valid number.'),
            'discount_value.min' => __('Discount must be at least 0.'),
            'items.required' => __('At least one line item is required.'),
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
