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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import NoRecordsFound from '@/components/no-records-found';
import { Newspaper, Trash2 } from 'lucide-react';

interface NewsletterItem {
    id: number;
    email: string;
    created_at: string;
}

interface Props {
    newsletters: {
        data: NewsletterItem[];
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

export default function NewslettersIndex({ newsletters }: Props) {
    const { t } = useTranslation();
    const urlParams = new URLSearchParams(window.location.search);

    const [search, setSearch] = useState(urlParams.get('search') || '');
    const [perPage] = useState(urlParams.get('per_page') || '10');
    const [sortField, setSortField] = useState(urlParams.get('sort') || '');
    const [sortDirection, setSortDirection] = useState(urlParams.get('direction') || 'desc');
    const [deleteState, setDeleteState] = useState<{ isOpen: boolean; id: number | null; email: string }>({
        isOpen: false,
        id: null,
        email: '',
    });

    useFlashMessages();

    const handleFilter = () => {
        const params: any = { search, per_page: perPage };
        if (sortField) {
            params.sort = sortField;
            params.direction = sortDirection;
        }
        router.get(route('newsletters.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSort = (field: string) => {
        const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(direction);
        router.get(
            route('newsletters.index'),
            { search, per_page: perPage, sort: field, direction },
            { preserveState: true, replace: true }
        );
    };

    const handleDelete = () => {
        if (!deleteState.id) return;
        router.delete(route('newsletters.destroy', deleteState.id), {
            onSuccess: () => setDeleteState({ isOpen: false, id: null, email: '' }),
        });
    };

    const tableColumns = [
        {
            key: 'id',
            header: '#',
            sortable: true,
            render: (_: any, row: NewsletterItem) => (
                <span className="font-mono text-xs text-muted-foreground">#{row.id}</span>
            ),
        },
        {
            key: 'email',
            header: t('Email Address'),
            sortable: true,
            render: (value: string) => <span className="font-medium">{value}</span>,
        },
        {
            key: 'created_at',
            header: t('Subscribed At'),
            sortable: true,
            render: (value: string) => formatDate(value),
        },
        {
            key: 'actions',
            header: t('Actions'),
            render: (_: any, row: NewsletterItem) => (
                <div className="flex gap-1">
                    <TooltipProvider>
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                    onClick={() =>
                                        setDeleteState({ isOpen: true, id: row.id, email: row.email })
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
            breadcrumbs={[{ label: t('Newsletters') }]}
            pageTitle={t('Newsletter Subscribers')}
        >
            <Head title={t('Newsletter Subscribers')} />

            <Card className="shadow-sm">
                <CardContent className="p-6 border-b bg-gray-50/50">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <SearchInput
                            value={search}
                            onChange={setSearch}
                            onSearch={handleFilter}
                            placeholder={t('Search by email...')}
                        />
                        <PerPageSelector
                            routeName="newsletters.index"
                            filters={{ search }}
                        />
                    </div>
                </CardContent>

                <CardContent className="p-0">
                    <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 max-h-[70vh] rounded-none w-full">
                        <div className="min-w-[600px]">
                            <DataTable
                                columns={tableColumns}
                                data={newsletters.data}
                                onSort={handleSort}
                                sortKey={sortField}
                                sortDirection={sortDirection as 'asc' | 'desc'}
                                className="rounded-none"
                                emptyState={
                                    <NoRecordsFound
                                        icon={Newspaper}
                                        title={t('No subscribers found')}
                                        description={t('Newsletter subscribers from your landing page will appear here.')}
                                        hasFilters={!!search}
                                        onClearFilters={() => {
                                            setSearch('');
                                            router.get(route('newsletters.index'), {}, { preserveState: true, replace: true });
                                        }}
                                    />
                                }
                            />
                        </div>
                    </div>
                </CardContent>

                <CardContent className="px-4 py-2 border-t bg-gray-50/30">
                    <Pagination
                        data={newsletters}
                        routeName="newsletters.index"
                        filters={{ search, per_page: perPage, ...(sortField && { sort: sortField, direction: sortDirection }) }}
                    />
                </CardContent>
            </Card>

            <ConfirmationDialog
                open={deleteState.isOpen}
                onOpenChange={(open) =>
                    setDeleteState((prev) => ({ ...prev, isOpen: open }))
                }
                title={t('Delete Subscriber')}
                message={`${t('Are you sure you want to remove')} "${deleteState.email}"?`}
                confirmText={t('Delete')}
                onConfirm={handleDelete}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
