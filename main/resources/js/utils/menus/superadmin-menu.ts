import { LayoutGrid, Users, Settings, Image, Mail, CreditCard, LayoutTemplate, MessageSquare, Newspaper } from 'lucide-react';
import { NavItem } from '@/types';

export const getSuperAdminMenu = (t: (key: string) => string): NavItem[] => [
    {
        title: t('Dashboard'),
        href: route('dashboard'),
        icon: LayoutGrid,
        permission: 'manage-dashboard',
        order: 1,
    },
    {
        title: t('Users'),
        href: route('users.index'),
        icon: Users,
        permission: 'manage-users',
        order: 20,
    },
    {
        title: t('Email Templates'),
        href: route('email-templates.index'),
        icon: Mail,
        permission: 'manage-email-templates',
        order: 2850,
    },
    {
        title: t('Subscriptions'),
        icon: CreditCard,
        permission: 'manage-plans',
        order: 2800,
        children: [
            {
                title: t('Subscription Setting'),
                href: route('plans.index'),
                permission: 'manage-plans',
            },
            {
                title: t('Coupons'),
                href: route('coupons.index'),
                permission: 'manage-coupons',
            },
            {
                title: t('Bank Transfer Requests'),
                href: route('bank-transfer.index'),
                permission: 'manage-bank-transfer-requests',
            },
            {
                title: t('Orders'),
                href: route('orders.index'),
                permission: 'manage-orders',
            },
        ]
    },
    {
        title: t('Media Library'),
        href: route('media-library'),
        icon: Image,
        permission: 'manage-media',
        order: 2950,
    },
    {
        title: t('Landing Page'),
        href: route('landing-page.settings'),
        icon: LayoutTemplate,
        permission: 'manage-settings',
        order: 3020,
    },
    {
        title: t('Newsletters'),
        href: route('newsletters.index'),
        icon: Newspaper,
        permission: 'manage-settings',
        order: 3025,
    },
    {
        title: t('Contacts'),
        href: route('contacts.index'),
        icon: MessageSquare,
        permission: 'manage-settings',
        order: 3030,
    },
    {
        title: t('Settings'),
        href: route('settings.index'),
        icon: Settings,
        permission: 'manage-settings',
        order: 3050,
    },
];
