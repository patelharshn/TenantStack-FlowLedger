import { ReactNode } from 'react';

interface PageButton {
    id: string;
    component: ReactNode;
    order?: number;
    route?: string;
}

// Extension point for page-specific extra buttons. No extra buttons are registered in this version.
export const usePageButtons = (_hookName: string, _data?: any, _admin: boolean = false): PageButton[] => {
    return [];
};
