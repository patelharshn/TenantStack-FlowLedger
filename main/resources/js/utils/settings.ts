import { SettingMenuItem } from './menus/company-setting';
import { getCompanySettings } from './menus/company-setting';
import { getSuperAdminSettings } from './menus/superadmin-setting';
import { usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

const getCoreSettingsItems = (userRoles: string[], t: (key: string) => string): SettingMenuItem[] => {
    if (userRoles.includes('superadmin')) {
        return getSuperAdminSettings(t);
    }
    return getCompanySettings(t);
};

// Filter settings items based on permissions
const filterByPermission = (items: SettingMenuItem[], userPermissions: string[]): SettingMenuItem[] => {
    return items.filter(item => userPermissions.includes(item.permission));
};

// Main function to get filtered settings items
export const allSettingsItems = (): SettingMenuItem[] => {
    const { auth } = usePage().props as any;
    const { t } = useTranslation();
    const userPermissions = auth?.user?.permissions || [];
    const userRoles = auth?.user?.roles || [];

    const coreSettingsItems = getCoreSettingsItems(userRoles, t);

    // Sort by order
    const sortedItems = coreSettingsItems.sort((a, b) => (a.order || 999) - (b.order || 999));

    return filterByPermission(sortedItems, userPermissions);
};