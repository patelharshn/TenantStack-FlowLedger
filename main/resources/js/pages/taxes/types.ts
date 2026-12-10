import { PaginatedData, ModalState, AuthContext, CreateProps } from '@/types/common';

export interface Tax {
    id: number;
    name: string;
    rate: number;
    type: 'percent';
    is_default: boolean;
    created_at: string;
}

export interface CreateTaxFormData {
    name: string;
    rate: number;
    type: 'percent';
    is_default: boolean;
}

export interface EditTaxFormData extends CreateTaxFormData {}

export interface CreateTaxProps extends CreateProps {
}

export interface EditTaxProps {
    tax: Tax;
    onSuccess: () => void;
}

export interface TaxFilters {
    name: string;
}

export type PaginatedTaxs = PaginatedData<Tax>;
export type TaxModalState = ModalState<Tax>;

export interface TaxsIndexProps {
    taxes: PaginatedTaxs;
    auth: AuthContext;
    [key: string]: unknown;
}
