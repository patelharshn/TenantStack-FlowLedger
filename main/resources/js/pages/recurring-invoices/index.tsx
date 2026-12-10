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
import { Dialog } from "@/components/ui/dialog";
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Plus, Edit, Trash2, Repeat, Pause, Play } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FilterButton } from '@/components/ui/filter-button';
import { Pagination } from "@/components/ui/pagination";
import { formatDate } from '@/utils/helpers';
import Create from './create';
import EditRecurring from './edit';
import NoRecordsFound from '@/components/no-records-found';

import { RecurringInvoice, RecurringIndexProps, RecurringFilters, RecurringModalState } from './types';

export default function Index() {
    const { t } = useTranslation();
    const { recurringInvoices, clients, items, taxes, defaults, auth, ...pageProps } = usePage<RecurringIndexProps>().props;
    const urlParams = new URLSearchParams(window.location.search);

    const [filters, setFilters] = useState<RecurringFilters>({
        client_id: urlParams.get('client_id') || '',
        frequency: urlParams.get('frequency') || '',
        status: urlParams.get('status') || ''
    });

    const [perPage] = useState(urlParams.get('per_page') || '10');
    const [sortField, setSortField] = useState(urlParams.get('sort') || '');
    const [sortDirection, setSortDirection] = useState(urlParams.get('direction') || 'asc');

    const [modalState, setModalState] = useState<RecurringModalState>({
        isOpen: false,
        mode: '',
        data: null
    });
    const [showFilters, setShowFilters] = useState(false);

    useFlashMessages();

    const { deleteState, openDeleteDialog, closeDeleteDialog, confirmDelete } = useDeleteHandler({
        routeName: 'recurring-invoices.destroy',
        defaultMessage: t('Are you sure you want to delete this recurring invoice?')
    });

    const handleFilter = () => {
        router.get(route('recurring-invoices.index'), {...filters, per_page: perPage, sort: sortField, direction: sortDirection}, {
            preserveState: true,
            replace: true
        });
    };

    const handleSort = (field: string) => {
        const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(direction);
        router.get(route('recurring-invoices.index'), {...filters, per_page: perPage, sort: field, direction}, {
            preserveState: true,
            replace: true
        });
    };

    const clearFilters = () => {
        setFilters({ client_id: '', frequency: '', status: '' });
        router.get(route('recurring-invoices.index'), {per_page: perPage});
    };

    const openModal = (mode: 'add' | 'edit', data: RecurringInvoice | null = null) => {
        setModalState({
            isOpen: true,
            mode,
            data
        });
    };

    const closeModal = () => {
        setModalState({
            isOpen: false,
            mode: '',
            data: null
        });
    };

    const statusClass = (status: string) => status === 'active'
        ? 'bg-green-100 text-green-800'
        : status === 'paused' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800';

    const tableColumns = [
        {
            key: 'client',
            header: t('Client'),
            render: (_: any, recurring: RecurringInvoice) => recurring.client?.name || '-'
        },
        {
            key: 'frequency',
            header: t('Frequency'),
            sortable: true,
            render: (value: string) => <span className="capitalize">{t(value.charAt(0).toUpperCase() + value.slice(1))}</span>
        },
        {
            key: 'next_run_date',
            header: t('Next Run'),
            sortable: true,
            render: (value: string) => value ? formatDate(value, pageProps) : '-'
        },
        {
            key: 'end_date',
            header: t('End Date'),
            render: (value: string) => value ? formatDate(value, pageProps) : '-'
        },
        {
            key: 'invoices_count',
            header: t('Generated'),
            render: (value: number) => value || 0
        },
        {
            key: 'auto_send',
            header: t('Auto Send'),
            render: (value: boolean) => value ? t('Yes') : t('No')
        },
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
            render: (_: any, recurring: RecurringInvoice) => (
                <div className="flex gap-1">
                    <TooltipProvider>
                        {auth.user?.permissions?.includes('edit-recurring-invoices') && recurring.status !== 'completed' && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => router.patch(route('recurring-invoices.toggle-status', recurring.id), {}, { preserveScroll: true })}
                                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                    >
                                        {recurring.status === 'active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{recurring.status === 'active' ? t('Pause') : t('Resume')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {auth.user?.permissions?.includes('edit-recurring-invoices') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => openModal('edit', recurring)} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{t('Edit')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {auth.user?.permissions?.includes('delete-recurring-invoices') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => openDeleteDialog(recurring.id)}
                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                    >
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

    return (
        <AuthenticatedLayout
            breadcrumbs={[{label: t('Recurring Invoices')}]}
            pageTitle={t('Manage Recurring Invoices')}
            pageActions={
                <div className="flex gap-2">
                    <TooltipProvider>
                        {auth.user?.permissions?.includes('create-recurring-invoices') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button size="sm" onClick={() => openModal('add')}>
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
            <Head title={t('Recurring Invoices')} />

            <Card className="shadow-sm">
                <CardContent className="p-3 sm:p-4 lg:p-6 border-b bg-gray-50/50">
                    <div className="flex items-center justify-end gap-2">
                        <PerPageSelector
                            routeName="recurring-invoices.index"
                            filters={{...filters}}
                            className="w-28 sm:w-32"
                        />
                        <div className="relative">
                            <FilterButton
                                showFilters={showFilters}
                                onToggle={() => setShowFilters(!showFilters)}
                            />
                            {(() => {
                                const activeFilters = [filters.client_id, filters.frequency, filters.status].filter(Boolean).length;
                                return activeFilters > 0 && (
                                    <span className="absolute -top-2 -end-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                                        {activeFilters}
                                    </span>
                                );
                            })()}
                        </div>
                    </div>
                </CardContent>

                {showFilters && (
                    <CardContent className="p-3 sm:p-4 lg:p-6 bg-blue-50/30 border-b">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('Frequency')}</label>
                                <Select value={filters.frequency} onValueChange={(value) => setFilters({...filters, frequency: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('Filter by frequency')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="weekly">{t('Weekly')}</SelectItem>
                                        <SelectItem value="monthly">{t('Monthly')}</SelectItem>
                                        <SelectItem value="quarterly">{t('Quarterly')}</SelectItem>
                                        <SelectItem value="yearly">{t('Yearly')}</SelectItem>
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
                                        <SelectItem value="active">{t('Active')}</SelectItem>
                                        <SelectItem value="paused">{t('Paused')}</SelectItem>
                                        <SelectItem value="completed">{t('Completed')}</SelectItem>
                                    </SelectContent>
                                </Select>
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
                            data={recurringInvoices.data}
                            columns={tableColumns}
                            onSort={handleSort}
                            sortKey={sortField}
                            sortDirection={sortDirection as 'asc' | 'desc'}
                            className="rounded-none"
                            emptyState={
                                <NoRecordsFound
                                    icon={Repeat}
                                    title={t('No recurring invoices found')}
                                    description={t('Get started by creating your first recurring invoice.')}
                                    hasFilters={!!(filters.client_id || filters.frequency || filters.status)}
                                    onClearFilters={clearFilters}
                                    createPermission="create-recurring-invoices"
                                    onCreateClick={() => openModal('add')}
                                    createButtonText={t('Create Recurring Invoice')}
                                    className="h-auto"
                                />
                            }
                        />
                        </div>
                    </div>
                </CardContent>

                <CardContent className="px-2 sm:px-4 py-2 border-t bg-gray-50/30 overflow-x-auto">
                    <Pagination
                        data={recurringInvoices}
                        routeName="recurring-invoices.index"
                        filters={{...filters, per_page: perPage}}
                    />
                </CardContent>
            </Card>

            <Dialog open={modalState.isOpen} onOpenChange={closeModal}>
                {modalState.mode === 'add' && (
                    <Create clients={clients} items={items} taxes={taxes} defaults={defaults} onSuccess={closeModal} />
                )}
                {modalState.mode === 'edit' && modalState.data && (
                    <EditRecurring
                        recurring={modalState.data}
                        clients={clients}
                        items={items}
                        taxes={taxes}
                        defaults={defaults}
                        onSuccess={closeModal}
                    />
                )}
            </Dialog>

            <ConfirmationDialog
                open={deleteState.isOpen}
                onOpenChange={closeDeleteDialog}
                title={t('Delete Recurring Invoice')}
                message={deleteState.message}
                confirmText={t('Delete')}
                onConfirm={confirmDelete}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
