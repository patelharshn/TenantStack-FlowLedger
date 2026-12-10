import { useState } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { useDeleteHandler } from '@/hooks/useDeleteHandler';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PerPageSelector } from '@/components/ui/per-page-selector';
import AuthenticatedLayout from "@/layouts/authenticated-layout";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { DatePicker } from '@/components/ui/date-picker';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Plus, Edit, Trash2, FileText, Eye, Download } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FilterButton } from '@/components/ui/filter-button';
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { formatCurrency, formatDate } from '@/utils/helpers';
import NoRecordsFound from '@/components/no-records-found';

import { Invoice, InvoicesIndexProps, InvoiceFilters, invoiceStatuses, quoteStatuses, statusClass, routeGroup } from './types';

export default function Index() {
    const { t } = useTranslation();
    const { invoices, clients, type, auth, ...pageProps } = usePage<InvoicesIndexProps>().props;
    const urlParams = new URLSearchParams(window.location.search);
    const group = routeGroup(type);
    const isQuote = type === 'quote';
    const can = (permission: string) => auth.user?.permissions?.includes(permission);

    const [filters, setFilters] = useState<InvoiceFilters>({
        number: urlParams.get('number') || '',
        client_id: urlParams.get('client_id') || '',
        status: urlParams.get('status') || '',
        date_from: urlParams.get('date_from') || '',
        date_to: urlParams.get('date_to') || ''
    });

    const [perPage] = useState(urlParams.get('per_page') || '10');
    const [sortField, setSortField] = useState(urlParams.get('sort') || '');
    const [sortDirection, setSortDirection] = useState(urlParams.get('direction') || 'asc');
    const [showFilters, setShowFilters] = useState(false);

    useFlashMessages();

    const { deleteState, openDeleteDialog, closeDeleteDialog, confirmDelete } = useDeleteHandler({
        routeName: group + '.destroy',
        defaultMessage: isQuote ? t('Are you sure you want to delete this quote?') : t('Are you sure you want to delete this invoice?')
    });

    const handleFilter = () => {
        router.get(route(group + '.index'), {...filters, per_page: perPage, sort: sortField, direction: sortDirection}, {
            preserveState: true,
            replace: true
        });
    };

    const handleSort = (field: string) => {
        const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(direction);
        router.get(route(group + '.index'), {...filters, per_page: perPage, sort: field, direction}, {
            preserveState: true,
            replace: true
        });
    };

    const clearFilters = () => {
        setFilters({ number: '', client_id: '', status: '', date_from: '', date_to: '' });
        router.get(route(group + '.index'), {per_page: perPage});
    };

    const isEditable = (invoice: Invoice) => invoice.status === 'draft';
    const isDeletable = (invoice: Invoice) => isQuote
        ? ['draft', 'declined', 'expired'].includes(invoice.status)
        : ['draft', 'cancelled'].includes(invoice.status) && Number(invoice.paid_total) === 0;

    const tableColumns = [
        {
            key: 'number',
            header: isQuote ? t('Quote #') : t('Invoice #'),
            sortable: true,
            render: (value: string, invoice: Invoice) => (
                can('view-' + group) ? (
                    <a href={route(group + '.show', invoice.id)} className="font-medium text-primary hover:underline">{value}</a>
                ) : <span className="font-medium">{value}</span>
            )
        },
        {
            key: 'client',
            header: t('Client'),
            render: (_: any, invoice: Invoice) => invoice.client?.name || '-'
        },
        {
            key: 'issue_date',
            header: t('Issue Date'),
            sortable: true,
            render: (value: string) => value ? formatDate(value, pageProps) : '-'
        },
        {
            key: 'due_date',
            header: isQuote ? t('Valid Until') : t('Due Date'),
            sortable: true,
            render: (value: string) => value ? formatDate(value, pageProps) : '-'
        },
        {
            key: 'total',
            header: t('Total'),
            sortable: true,
            render: (value: number) => formatCurrency(value, pageProps)
        },
        ...(!isQuote ? [{
            key: 'paid_total',
            header: t('Balance'),
            render: (_: any, invoice: Invoice) => formatCurrency(Number(invoice.total) - Number(invoice.paid_total), pageProps)
        }] : []),
        {
            key: 'status',
            header: t('Status'),
            sortable: true,
            render: (value: string) => (
                <span className={`px-2 py-1 rounded-full text-sm capitalize ${statusClass(value)}`}>
                    {t(value.charAt(0).toUpperCase() + value.slice(1))}
                </span>
            )
        },
        {
            key: 'actions',
            header: t('Actions'),
            render: (_: any, invoice: Invoice) => (
                <div className="flex gap-1">
                    <TooltipProvider>
                        {can('view-' + group) && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => router.visit(route(group + '.show', invoice.id))} className="h-8 w-8 p-0 text-green-600 hover:text-green-700">
                                        <Eye className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{t('View')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {can('edit-' + group) && isEditable(invoice) && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => router.visit(route(group + '.edit', invoice.id))} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{t('Edit')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {can('download-' + group) && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => window.open(route(group + '.download', invoice.id), '_blank')} className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{t('Download')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {can('delete-' + group) && isDeletable(invoice) && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(invoice.id)} className="h-8 w-8 p-0 text-destructive hover:text-destructive">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{t('Delete')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                    </TooltipProvider>
                </div>
            )
        }
    ];

    const statuses = isQuote ? quoteStatuses : invoiceStatuses;
    const pageTitle = isQuote ? t('Quotes') : t('Invoices');

    return (
        <AuthenticatedLayout
            breadcrumbs={[{label: pageTitle}]}
            pageTitle={isQuote ? t('Manage Quotes') : t('Manage Invoices')}
            pageActions={
                <div className="flex gap-2">
                    <TooltipProvider>
                        {can('create-' + group) && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button size="sm" onClick={() => router.visit(route(group + '.create'))}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{t('Create')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                    </TooltipProvider>
                </div>
            }
        >
            <Head title={pageTitle} />

            <Card className="shadow-sm">
                <CardContent className="p-3 sm:p-4 lg:p-6 border-b bg-gray-50/50">
                    <div className="flex flex-col gap-3 sm:gap-4">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                            <div className="flex-1 min-w-0">
                                <SearchInput
                                    value={filters.number}
                                    onChange={(value) => setFilters({...filters, number: value})}
                                    onSearch={handleFilter}
                                    placeholder={isQuote ? t('Search quotes...') : t('Search invoices...')}
                                    className="w-full"
                                />
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <PerPageSelector
                                    routeName={group + '.index'}
                                    filters={{...filters}}
                                    className="w-28 sm:w-32"
                                />
                                <div className="relative">
                                    <FilterButton
                                        showFilters={showFilters}
                                        onToggle={() => setShowFilters(!showFilters)}
                                    />
                                    {(() => {
                                        const activeFilters = [filters.client_id, filters.status, filters.date_from, filters.date_to].filter(Boolean).length;
                                        return activeFilters > 0 && (
                                            <span className="absolute -top-2 -end-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                                                {activeFilters}
                                            </span>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>

                {showFilters && (
                    <CardContent className="p-3 sm:p-4 lg:p-6 bg-blue-50/30 border-b">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('Client')}</label>
                                <Select value={filters.client_id} onValueChange={(value) => setFilters({...filters, client_id: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('Filter by client')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clients.map((client) => (
                                            <SelectItem key={client.id} value={client.id.toString()}>{client.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('Status')}</label>
                                <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('Filter by status')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statuses.map((status) => (
                                            <SelectItem key={status} value={status}>{t(status.charAt(0).toUpperCase() + status.slice(1))}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('From')}</label>
                                <DatePicker value={filters.date_from} onChange={(value) => setFilters({...filters, date_from: value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('To')}</label>
                                <DatePicker value={filters.date_to} onChange={(value) => setFilters({...filters, date_to: value})} />
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={handleFilter} size="sm">{t('Apply')}</Button>
                                <Button variant="outline" onClick={clearFilters} size="sm">{t('Clear')}</Button>
                            </div>
                        </div>
                    </CardContent>
                )}

                <CardContent className="p-0">
                    <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 max-h-[70vh] rounded-none w-full">
                        <div className="min-w-[900px]">
                        <DataTable
                            data={invoices.data}
                            columns={tableColumns}
                            onSort={handleSort}
                            sortKey={sortField}
                            sortDirection={sortDirection as 'asc' | 'desc'}
                            className="rounded-none"
                            emptyState={
                                <NoRecordsFound
                                    icon={FileText}
                                    title={isQuote ? t('No quotes found') : t('No invoices found')}
                                    description={isQuote ? t('Get started by creating your first quote.') : t('Get started by creating your first invoice.')}
                                    hasFilters={!!(filters.number || filters.client_id || filters.status || filters.date_from || filters.date_to)}
                                    onClearFilters={clearFilters}
                                    createPermission={'create-' + group}
                                    onCreateClick={() => router.visit(route(group + '.create'))}
                                    createButtonText={isQuote ? t('Create Quote') : t('Create Invoice')}
                                    className="h-auto"
                                />
                            }
                        />
                        </div>
                    </div>
                </CardContent>

                <CardContent className="px-2 sm:px-4 py-2 border-t bg-gray-50/30 overflow-x-auto">
                    <Pagination
                        data={invoices}
                        routeName={group + '.index'}
                        filters={{...filters, per_page: perPage}}
                    />
                </CardContent>
            </Card>

            <ConfirmationDialog
                open={deleteState.isOpen}
                onOpenChange={closeDeleteDialog}
                title={isQuote ? t('Delete Quote') : t('Delete Invoice')}
                message={deleteState.message}
                confirmText={t('Delete')}
                onConfirm={confirmDelete}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
