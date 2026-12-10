import { PaginatedData, AuthContext } from '@/types/common';

export type DocumentType = 'invoice' | 'quote';

export interface ClientOption {
    id: number;
    name: string;
    company?: string;
    currency?: string;
}

export interface TaxOption {
    id: number;
    name: string;
    rate: number | string;
}

export interface ItemOption {
    id: number;
    name: string;
    description?: string;
    unit_price: number | string;
    tax_id?: number | null;
    unit?: string;
}

export interface InvoiceLine {
    id?: number;
    item_id?: number | null;
    description: string;
    qty: number | string;
    price: number | string;
    tax_id?: number | null;
    tax_rate?: number | string;
    line_total?: number | string;
    tax?: { id: number; name: string } | null;
}

export interface InvoicePayment {
    id: number;
    method: string;
    amount: number | string;
    paid_at: string;
    reference?: string;
    transaction_id?: string;
}

export interface Invoice {
    id: number;
    number: string;
    type: DocumentType;
    client_id: number;
    client?: ClientOption & { email?: string; address?: string; phone?: string; tax_no?: string };
    issue_date: string;
    due_date?: string | null;
    status: string;
    subtotal: number | string;
    discount_type: 'fixed' | 'percent';
    discount_value: number | string;
    discount: number | string;
    tax_total: number | string;
    total: number | string;
    paid_total: number | string;
    notes?: string;
    terms?: string;
    payment_token: string;
    sent_at?: string | null;
    items?: InvoiceLine[];
    payments?: InvoicePayment[];
    converted_from?: number | null;
    converted_from_invoice?: { id: number; number: string } | null;
    created_at: string;
}

export interface InvoiceDefaults {
    due_days: number;
    terms?: string | null;
    tax_id?: string | number | null;
}

export interface FormLine {
    id: string;
    item_id: string;
    description: string;
    qty: string;
    price: string;
    tax_id: string;
}

export interface InvoiceFormData {
    client_id: string;
    issue_date: string;
    due_date: string;
    discount_type: 'fixed' | 'percent';
    discount_value: string;
    notes: string;
    terms: string;
    items: FormLine[];
    [key: string]: any;
}

export interface InvoiceFormProps {
    type: DocumentType;
    clients: ClientOption[];
    items: ItemOption[];
    taxes: TaxOption[];
    defaults: InvoiceDefaults;
    invoice?: Invoice;
}

export interface InvoiceFilters {
    number: string;
    client_id: string;
    status: string;
    date_from: string;
    date_to: string;
}

export interface InvoicesIndexProps {
    invoices: PaginatedData<Invoice>;
    clients: ClientOption[];
    type: DocumentType;
    auth: AuthContext;
    [key: string]: unknown;
}

export const invoiceStatuses = ['draft', 'sent', 'partial', 'paid', 'overdue', 'cancelled'];
export const quoteStatuses = ['draft', 'sent', 'accepted', 'declined', 'expired'];

export const statusClass = (status: string): string => {
    switch (status) {
        case 'paid':
        case 'accepted':
            return 'bg-green-100 text-green-800';
        case 'partial':
        case 'sent':
            return 'bg-blue-100 text-blue-800';
        case 'overdue':
        case 'declined':
        case 'cancelled':
            return 'bg-red-100 text-red-800';
        case 'expired':
            return 'bg-orange-100 text-orange-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

export const routeGroup = (type: DocumentType): 'invoices' | 'quotes' => (type === 'quote' ? 'quotes' : 'invoices');
