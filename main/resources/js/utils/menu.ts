import { NavItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { getCompanyMenu } from './menus/company-menu';
import { getSuperAdminMenu } from './menus/superadmin-menu';
import * as LucideIcons from 'lucide-react';

const getCoreMenuItems = (userRoles: string[], t: (key: string) => string): NavItem[] => {
    if (userRoles.includes('superadmin')) {
        return getSuperAdminMenu(t);
    }
    return getCompanyMenu(t);
};

const getCustomMenuItems = (t: (key: string) => string): NavItem[] => {
    const { auth } = usePage().props as any;
    const customMenus = auth?.customMenus || [];

    return customMenus.map((menu: any) => {
        let iconComponent = null;
        if (menu.icon && typeof menu.icon === 'string') {
            const IconComponent = (LucideIcons as any)[menu.icon];
            if (IconComponent) {
                iconComponent = IconComponent;
            }
        }
        return { ...menu, icon: iconComponent };
    });
};

const filterByPermission = (items: NavItem[], userPermissions: string[]): NavItem[] => {
    return items.filter(item => {
        if (!item.permission) {
            if (item.children) {
                item.children = filterByPermission(item.children, userPermissions);
            }
            return true;
        }

        if (!userPermissions.includes(item.permission)) {
            return false;
        }

        if (item.children) {
            item.children = filterByPermission(item.children, userPermissions);
            return item.children.length > 0;
        }

        return true;
    });
};

export const allMenuItems = (): NavItem[] => {
    const { auth } = usePage().props as any;
    const { t } = useTranslation();
    const userPermissions = auth?.user?.permissions || [];
    const userRoles = auth?.user?.roles || [];

    const coreMenuItems = getCoreMenuItems(userRoles, t);
    const customMenuItems = getCustomMenuItems(t);

    const customParentMenus = customMenuItems.filter(menu => !menu.parent);
    const customChildMenus = customMenuItems.filter(menu => menu.parent);

    const allItems = [...coreMenuItems, ...customParentMenus];

    customChildMenus.forEach(childItem => {
        const parentMenu = allItems.find(item => item.name === childItem.parent);
        if (parentMenu) {
            if (!parentMenu.children) parentMenu.children = [];
            parentMenu.children.push({ ...childItem, parent: undefined });
            parentMenu.children.sort((a, b) => (a.order || 999) - (b.order || 999));
        } else {
            allItems.push(childItem);
        }
    });

    const sorted = allItems.sort((a, b) => (a.order || 999) - (b.order || 999));

    return filterByPermission(sorted, userPermissions);
};
