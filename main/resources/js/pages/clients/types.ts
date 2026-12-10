import { PaginatedData, ModalState, AuthContext, CreateProps } from '@/types/common';

export interface Client {
    id: number;
    name: string;
    company?: string;
    email?: string;
    phone?: string;
    address?: string;
    tax_no?: string;
    currency?: string;
    notes?: string;
    status: boolean;
    invoices_count?: number;
    created_at: string;
}

export interface CreateClientFormData {
    name: string;
    company: string;
    email: string;
    phone: string;
    address: string;
    tax_no: string;
    currency: string;
    notes: string;
    status: boolean;
}

export interface EditClientFormData extends CreateClientFormData {}

export interface CreateClientProps extends CreateProps {
}

export interface EditClientProps {
    client: Client;
    onSuccess: () => void;
}

export interface ClientFilters {
    name: string;
    email: string;
    status: string;
}

export type PaginatedClients = PaginatedData<Client>;
export type ClientModalState = ModalState<Client>;

export interface ClientsIndexProps {
    clients: PaginatedClients;
    auth: AuthContext;
    [key: string]: unknown;
}
