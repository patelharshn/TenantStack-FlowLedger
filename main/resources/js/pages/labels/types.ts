import { PaginatedData, ModalState, AuthContext, CreateProps } from '@/types/common';

export interface Label {
    id: number;
    name: string;
    color: string;
    tasks_count?: number;
    created_at: string;
}

export interface LabelFormData {
    name: string;
    color: string;
}

export interface CreateLabelProps extends CreateProps {}

export interface EditLabelProps {
    label: Label;
    onSuccess: () => void;
}

export interface LabelFilters {
    name: string;
}

export type PaginatedLabels = PaginatedData<Label>;
export type LabelModalState = ModalState<Label>;

export interface LabelsIndexProps {
    labels: PaginatedLabels;
    auth: AuthContext;
    [key: string]: unknown;
}
