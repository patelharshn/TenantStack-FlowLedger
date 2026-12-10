import { LayoutGrid, Users, Settings, Image, CreditCard, Mail, FolderKanban, CheckSquare, Tag, Receipt } from 'lucide-react';
import { NavItem } from '@/types';

export const getCompanyMenu = (t: (key: string) => string): NavItem[] => [
    {
        title: t('Dashboard'),
        href: route('dashboard'),
        icon: LayoutGrid,
        permission: 'manage-dashboard',
        order: 1,
    },
    {
        title: t('Projects'),
        href: route('projects.index'),
        icon: FolderKanban,
        permission: 'manage-projects',
        order: 20,
    },
    {
        title: t('Tasks'),
        href: route('tasks.index'),
        icon: CheckSquare,
        permission: 'manage-tasks',
        order: 25,
    },
    {
        title: t('Labels'),
        href: route('labels.index'),
        icon: Tag,
        permission: 'manage-labels',
        order: 30,
    },
    {
        title: t('User Management'),
        icon: Users,
        permission: 'manage-users',
        order: 10,
        children: [
            {
                title: t('Roles'),
                href: route('roles.index'),
                permission: 'manage-roles',
            },
            {
                title: t('Users'),
                href: route('users.index'),
                permission: 'manage-users',
            },
        ],
    },
    {
        title: t('Invoicing'),
        icon: Receipt,
        permission: 'manage-invoices',
        order: 40,
        children: [
            {
                title: t('Invoices'),
                href: route('invoices.index'),
                permission: 'manage-invoices',
            },
            {
                title: t('Quotes'),
                href: route('quotes.index'),
                permission: 'manage-quotes',
            },
            {
                title: t('Recurring Invoices'),
                href: route('recurring-invoices.index'),
                permission: 'manage-recurring-invoices',
            },
            {
                title: t('Clients'),
                href: route('clients.index'),
                permission: 'manage-clients',
            },
            {
                title: t('Items'),
                href: route('items.index'),
                permission: 'manage-items',
            },
            {
                title: t('Taxes'),
                href: route('taxes.index'),
                permission: 'manage-taxes',
            },
        ],
    },
    {
        title: t('Plan'),
        icon: CreditCard,
        permission: 'manage-plans',
        order: 2800,
        children: [
            {
                title: t('Setup Subscription Plan'),
                href: route('plans.index'),
                permission: 'manage-plans',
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
        ],
    },
    {
        title: t('Email Templates'),
        href: route('email-templates.index'),
        icon: Mail,
        permission: 'manage-email-templates',
        order: 2860,
    },
    {
        title: t('Media Library'),
        href: route('media-library'),
        icon: Image,
        permission: 'manage-media',
        order: 2900,
    },
    {
        title: t('Settings'),
        href: route('settings.index'),
        icon: Settings,
        permission: 'manage-settings',
        order: 3000,
    },
];
