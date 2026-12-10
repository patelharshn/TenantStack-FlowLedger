import { ReactNode } from 'react';

interface FormField {
    id: string;
    component: ReactNode;
    order?: number;
}

// Extension point for page-specific extra form fields. No extra fields are registered in this version.
export const useFormFields = (_hookName: string, _data: any, _setData: any, _errors: any, _mode: string = 'create', ..._additionalParams: any[]): FormField[] => {
    return [];
};
