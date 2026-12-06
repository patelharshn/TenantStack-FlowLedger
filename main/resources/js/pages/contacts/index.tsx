import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { formatDate } from '@/utils/helpers';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { Pagination } from '@/components/ui/pagination';
import { SearchInput } from '@/components/ui/search-input';
import { PerPageSelector } from '@/components/ui/per-page-selector';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import NoRecordsFound from '@/components/no-records-found';
import { Eye, MessageSquare, Trash2 } from 'lucide-react';

interface ContactItem {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    created_at: string;
}

interface Props {
    contacts: {
        data: ContactItem[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
        links: any;
        meta: any;
    };
}

export default function ContactsIndex({ contacts }: Props) {
    const { t } = useTranslation();
    const urlParams = new URLSearchParams(window.location.search);

    const [search, setSearch] = useState(urlParams.get('search') || '');
    const [perPage] = useState(urlParams.get('per_page') || '10');
    const [sortField, setSortField] = useState(urlParams.get('sort') || '');
    const [sortDirection, setSortDirection] = useState(urlParams.get('direction') || 'desc');
    const [viewContact, setViewContact] = useState<ContactItem | null>(null);
    const [deleteState, setDeleteState] = useState<{ isOpen: boolean; id: number | null; name: string }>({
        isOpen: false,
        id: null,
        name: '',
    });

    useFlashMessages();

    const handleFilter = () => {
        const params: any = { search, per_page: perPage };
        if (sortField) {
            params.sort = sortField;
            params.direction = sortDirection;
        }
        router.get(route('contacts.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSort = (field: string) => {
        const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(direction);
        router.get(
            route('contacts.index'),
            { search, per_page: perPage, sort: field, direction },
            { preserveState: true, replace: true }
        );
    };

    const handleDelete = () => {
        if (!deleteState.id) return;
        router.delete(route('contacts.destroy', deleteState.id), {
            onSuccess: () => setDeleteState({ isOpen: false, id: null, name: '' }),
        });
    };

    const tableColumns = [
        {
            key: 'id',
            header: '#',
            sortable: true,
            render: (_: any, row: ContactItem) => (
                <span className="font-mono text-xs text-muted-foreground">#{row.id}</span>
            ),
        },
        {
            key: 'name',
            header: t('Name'),
            sortable: true,
            render: (value: string) => <span className="font-medium">{value}</span>,
        },
        {
            key: 'email',
            header: t('Email'),
            sortable: true,
        },
        {
            key: 'subject',
            header: t('Subject'),
            sortable: true,
            render: (value: string) => (
                <span className="block max-w-[240px] truncate">{value}</span>
            ),
        },
        {
            key: 'created_at',
            header: t('Submitted At'),
            sortable: true,
            render: (value: string) => formatDate(value),
        },
        {
            key: 'actions',
            header: t('Actions'),
            render: (_: any, row: ContactItem) => (
                <div className="flex gap-1">
                    <TooltipProvider>
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700"
                                    onClick={() => setViewContact(row)}
                                >
                                    <Eye className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{t('View Message')}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <TooltipProvider>
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                    onClick={() =>
                                        setDeleteState({ isOpen: true, id: row.id, name: row.name })
                                    }
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{t('Delete')}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            breadcrumbs={[{ label: t('Contacts') }]}
            pageTitle={t('Contact Messages')}
        >
            <Head title={t('Contact Messages')} />

            <Card className="shadow-sm">
                <CardContent className="p-6 border-b bg-gray-50/50">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <SearchInput
                            value={search}
                            onChange={setSearch}
                            onSearch={handleFilter}
                            placeholder={t('Search by name, email, or subject...')}
                        />
                        <PerPageSelector
                            routeName="contacts.index"
                            filters={{ search }}
                        />
                    </div>
                </CardContent>

                <CardContent className="p-0">
                    <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 max-h-[70vh] rounded-none w-full">
                        <div className="min-w-[800px]">
                            <DataTable
                                columns={tableColumns}
                                data={contacts.data}
                                onSort={handleSort}
                                sortKey={sortField}
                                sortDirection={sortDirection as 'asc' | 'desc'}
                                className="rounded-none"
                                emptyState={
                                    <NoRecordsFound
                                        icon={MessageSquare}
                                        title={t('No contact messages found')}
                                        description={t('Contact submissions from your landing page will appear here.')}
                                        hasFilters={!!search}
                                        onClearFilters={() => {
                                            setSearch('');
                                            router.get(route('contacts.index'), {}, { preserveState: true, replace: true });
                                        }}
                                    />
                                }
                            />
                        </div>
                    </div>
                </CardContent>

                <CardContent className="px-4 py-2 border-t bg-gray-50/30">
                    <Pagination
                        data={contacts}
                        routeName="contacts.index"
                        filters={{ search, per_page: perPage, ...(sortField && { sort: sortField, direction: sortDirection }) }}
                    />
                </CardContent>
            </Card>

            {/* View Message Dialog */}
            <Dialog open={!!viewContact} onOpenChange={(open) => !open && setViewContact(null)}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{viewContact?.subject}</DialogTitle>
                    </DialogHeader>
                    {viewContact && (
                        <div className="space-y-3 text-sm">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3 text-xs">
                                <div>
                                    <span className="text-muted-foreground block">{t('Name')}</span>
                                    <span className="font-semibold text-foreground">{viewContact.name}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block">{t('Email')}</span>
                                    <span className="font-semibold text-foreground">{viewContact.email}</span>
                                </div>
                            </div>
                            <div className="rounded-lg border p-3.5 text-sm whitespace-pre-wrap leading-relaxed">
                                {viewContact.message}
                            </div>
                            <div className="text-xs text-muted-foreground text-end">
                                {formatDate(viewContact.created_at)}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <ConfirmationDialog
                open={deleteState.isOpen}
                onOpenChange={(open) =>
                    setDeleteState((prev) => ({ ...prev, isOpen: open }))
                }
                title={t('Delete Contact Message')}
                message={`${t('Are you sure you want to delete the message from')} "${deleteState.name}"?`}
                confirmText={t('Delete')}
                onConfirm={handleDelete}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
