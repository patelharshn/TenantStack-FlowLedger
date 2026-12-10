import { PaginatedData, ModalState, AuthContext, CreateProps } from '@/types/common';

export interface TaxOption {
    id: number;
    name: string;
    rate: number;
}

export interface Item {
    id: number;
    name: string;
    description?: string;
    unit_price: number;
    tax_id?: number | null;
    tax?: TaxOption | null;
    unit?: string;
    created_at: string;
}

export interface CreateItemFormData {
    name: string;
    description: string;
    unit_price: number;
    tax_id: string;
    unit: string;
}

export interface EditItemFormData extends CreateItemFormData {}

export interface CreateItemProps extends CreateProps {
    taxes: TaxOption[];
}

export interface EditItemProps {
    item: Item;
    onSuccess: () => void;
    taxes: TaxOption[];
}

export interface ItemFilters {
    name: string;
    tax_id: string;
}

export type PaginatedItems = PaginatedData<Item>;
export type ItemModalState = ModalState<Item>;

export interface ItemsIndexProps {
    items: PaginatedItems;
    taxes: TaxOption[];
    auth: AuthContext;
    [key: string]: unknown;
}
