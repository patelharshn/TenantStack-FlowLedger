import { PaginatedData, ModalState, AuthContext } from '@/types/common';
import { ClientOption, ItemOption, TaxOption, InvoiceDefaults } from '../invoices/types';

export interface RecurringTemplateLine {
    item_id?: number | null;
    description: string;
    qty: number;
    price: number;
    tax_id?: number | null;
}

export interface RecurringTemplate {
    due_days?: number;
    notes?: string | null;
    terms?: string | null;
    discount_type?: 'fixed' | 'percent';
    discount_value?: number;
    items?: RecurringTemplateLine[];
}

export interface RecurringInvoice {
    id: number;
    client_id: number;
    client?: { id: number; name: string; company?: string };
    template_data?: RecurringTemplate;
    frequency: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    next_run_date: string;
    end_date?: string | null;
    auto_send: boolean;
    status: 'active' | 'paused' | 'completed';
    last_run_at?: string | null;
    invoices_count?: number;
    created_at: string;
}

export interface RecurringFormLine {
    id: string;
    item_id: string;
    description: string;
    qty: string;
    price: string;
    tax_id: string;
}

export interface RecurringFormData {
    client_id: string;
    frequency: string;
    next_run_date: string;
    end_date: string;
    auto_send: boolean;
    status: string;
    due_days: string;
    discount_type: 'fixed' | 'percent';
    discount_value: string;
    notes: string;
    terms: string;
    items: RecurringFormLine[];
    [key: string]: any;
}

export interface RecurringFormProps {
    clients: ClientOption[];
    items: ItemOption[];
    taxes: TaxOption[];
    defaults: InvoiceDefaults;
    recurring?: RecurringInvoice;
    onSuccess: () => void;
}

export interface RecurringFilters {
    client_id: string;
    frequency: string;
    status: string;
}

export type RecurringModalState = ModalState<RecurringInvoice>;

export interface RecurringIndexProps {
    recurringInvoices: PaginatedData<RecurringInvoice>;
    clients: ClientOption[];
    items: ItemOption[];
    taxes: TaxOption[];
    defaults: InvoiceDefaults;
    auth: AuthContext;
    [key: string]: unknown;
}
