import { useState } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PerPageSelector } from '@/components/ui/per-page-selector';
import AuthenticatedLayout from "@/layouts/authenticated-layout";
import { Button } from '@/components/ui/button';
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { History, ArrowLeft } from "lucide-react";
import { FilterButton } from '@/components/ui/filter-button';
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import NoRecordsFound from '@/components/no-records-found';
import { formatDate, formatDateTime } from '@/utils/helpers';

interface LoginHistoryItem {
    id: number;
    user: {
        id: number;
        name: string;
        email: string;
    };
    ip: string;
    date: string;
    details: {
        status: string;
        country?: string;
        city?: string;
        browser_name?: string;
        os_name?: string;
        device_type?: string;
    };
    type: string;
    created_at: string;
}

interface LoginHistoryProps {
    loginHistories: {
        data: LoginHistoryItem[];
        links: any[];
        meta: any;
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    roles: Record<string, string>;
    auth: any;
    [key: string]: unknown;
}

interface LoginHistoryFilters {
    user_name: string;
    ip: string;
    role: string;
}

export default function LoginHistory() {
    const { t } = useTranslation();
    const { loginHistories, roles, auth } = usePage<LoginHistoryProps>().props;
    const urlParams = new URLSearchParams(window.location.search);

    const [filters, setFilters] = useState<LoginHistoryFilters>({
        user_name: urlParams.get('user_name') || '',
        ip: urlParams.get('ip') || '',
        role: urlParams.get('role') || ''
    });

    const [perPage] = useState(urlParams.get('per_page') || '10');
    const [sortField, setSortField] = useState(urlParams.get('sort') || '');
    const [sortDirection, setSortDirection] = useState(urlParams.get('direction') || 'asc');
    const [showFilters, setShowFilters] = useState(false);

    useFlashMessages();

    const handleFilter = () => {
        router.get(route('users.login-history'), {...filters, per_page: perPage, sort: sortField, direction: sortDirection}, {
            preserveState: true,
            replace: true
        });
    };

    const handleSort = (field: string) => {
        const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(direction);
        router.get(route('users.login-history'), {...filters, per_page: perPage, sort: field, direction}, {
            preserveState: true,
            replace: true
        });
    };

    const clearFilters = () => {
        setFilters({ user_name: '', ip: '', role: '' });
        router.get(route('users.login-history'), {per_page: perPage});
    };

    const tableColumns = [
        {
            key: 'user.name',
            header: t('User'),
            sortable: true,
            render: (_: any, item: LoginHistoryItem) => (
                <div>
                    <div className="font-medium">{item.user.name}</div>
                    <div className="text-sm text-muted-foreground">{item.user.email}</div>
                </div>
            )
        },
        {
            key: 'ip',
            header: t('IP Address'),
            sortable: true
        },
        {
            key: 'details',
            header: t('Location & Device'),
            render: (details: any) => (
                <div className="text-sm space-y-1">
                    <div>{details.city ? `${details.city}, ${details.country}` : 'Unknown'}</div>
                    <div className="text-muted-foreground">{details.browser_name} on {details.os_name}</div>
                    <div className="text-muted-foreground capitalize">{details.device_type}</div>
                    {details.isp && <div className="text-muted-foreground">ISP: {details.isp}</div>}
                    {details.org && <div className="text-muted-foreground">Org: {details.org}</div>}
                    {details.timezone && <div className="text-muted-foreground">TZ: {details.timezone}</div>}
                    {details.browser_language && <div className="text-muted-foreground">Lang: {details.browser_language}</div>}
                </div>
            )
        },
        {
            key: 'type',
            header: t('Role'),
            sortable: true,
            render: (value: string) => (
                <span className="capitalize px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                    {value}
                </span>
            )
        },
        {
            key: 'created_at',
            header: t('Time'),
            sortable: true,
            render: (value: string) => formatDateTime(value)
        }
    ];

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                {label: t('Users'), url: route('users.index')},
                {label: t('Login History')}
            ]}
            pageTitle={t('User Login History')}
        >
            <Head title={t('User Login History')} />

            <div className="space-y-4">
                {/* Search & Controls */}
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 flex-1 max-w-md">
                        <SearchInput
                            value={filters.user_name}
                            onChange={(value) => setFilters({...filters, user_name: value})}
                            onSearch={handleFilter}
                            placeholder={t('Search by user name...')}
                        />
                        <div className="relative">
                            <FilterButton
                                showFilters={showFilters}
                                onToggle={() => setShowFilters(!showFilters)}
                            />
                            {(() => {
                                const activeFilters = [filters.ip, filters.role].filter(Boolean).length;
                                return activeFilters > 0 && (
                                    <span className="absolute -top-2 -end-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                                        {activeFilters}
                                    </span>
                                );
                            })()}
                        </div>
                    </div>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                    <div className="rounded-md border p-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">{t('IP Address')}</label>
                                <Input
                                    placeholder={t('Filter by IP address')}
                                    value={filters.ip}
                                    onChange={(e) => setFilters({...filters, ip: e.target.value})}
                                />
                            </div>
                            {auth.user?.permissions?.includes('manage-roles') && (
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">{t('Role')}</label>
                                    <Select value={filters.role} onValueChange={(value) => setFilters({...filters, role: value})}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t('Filter by role')} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(roles).map(([name, label]) => (
                                                <SelectItem key={name} value={name}>
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            <div className="flex items-end gap-2">
                                <Button onClick={handleFilter} size="sm">{t('Apply')}</Button>
                                <Button variant="outline" onClick={clearFilters} size="sm">{t('Clear')}</Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Table */}
                <div className="rounded-md border">
                    <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/30 scrollbar-track-transparent max-h-[70vh] w-full">
                        <div className="min-w-[800px]">
                            <DataTable
                                data={loginHistories.data}
                                columns={tableColumns}
                                onSort={handleSort}
                                sortKey={sortField}
                                sortDirection={sortDirection as 'asc' | 'desc'}
                                className="rounded-none"
                                emptyState={
                                    <NoRecordsFound
                                        icon={History}
                                        title={t('No login history found')}
                                        description={t('No login records available.')}
                                        hasFilters={!!(filters.user_name || filters.ip || filters.role)}
                                        onClearFilters={clearFilters}
                                        className="h-auto"
                                    />
                                }
                            />
                        </div>
                    </div>
                </div>

                {/* Pagination */}
                <Pagination
                    data={loginHistories}
                    routeName="users.login-history"
                    filters={{...filters, per_page: perPage}}
                    perPageSelector={
                        <PerPageSelector
                            routeName="users.login-history"
                            filters={filters}
                        />
                    }
                />
            </div>
        </AuthenticatedLayout>
    );
}