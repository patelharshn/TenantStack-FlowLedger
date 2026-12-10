import { useState } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { useDeleteHandler } from '@/hooks/useDeleteHandler';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PerPageSelector } from '@/components/ui/per-page-selector';
import AuthenticatedLayout from "@/layouts/authenticated-layout";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Plus, Edit, Trash2, FolderKanban, Eye, Archive, ArchiveRestore } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate } from '@/utils/helpers';
import { FilterButton } from '@/components/ui/filter-button';
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { ListGridToggle } from '@/components/ui/list-grid-toggle';
import Create from './create';
import EditProject from './edit';
import NoRecordsFound from '@/components/no-records-found';

import { Project, ProjectsIndexProps, ProjectFilters, ProjectModalState } from './types';

export default function Index() {
    const { t } = useTranslation();
    const { projects, users, auth, ...pageProps } = usePage<ProjectsIndexProps>().props;
    const urlParams = new URLSearchParams(window.location.search);

    const [filters, setFilters] = useState<ProjectFilters>({
        name: urlParams.get('name') || '',
        status: urlParams.get('status') || '',
        owner_id: urlParams.get('owner_id') || ''
    });

    const [perPage] = useState(urlParams.get('per_page') || '10');
    const [sortField, setSortField] = useState(urlParams.get('sort') || '');
    const [sortDirection, setSortDirection] = useState(urlParams.get('direction') || 'asc');

    const [viewMode, setViewMode] = useState<'list' | 'grid'>(urlParams.get('view') as 'list' | 'grid' || 'list');
    const [modalState, setModalState] = useState<ProjectModalState>({
        isOpen: false,
        mode: '',
        data: null
    });
    const [showFilters, setShowFilters] = useState(false);

    useFlashMessages();

    const { deleteState, openDeleteDialog, closeDeleteDialog, confirmDelete } = useDeleteHandler({
        routeName: 'projects.destroy',
        defaultMessage: t('Are you sure you want to delete this project? All its lists and tasks will be deleted.')
    });

    const handleFilter = () => {
        router.get(route('projects.index'), {...filters, per_page: perPage, sort: sortField, direction: sortDirection, view: viewMode}, {
            preserveState: true,
            replace: true
        });
    };

    const handleSort = (field: string) => {
        const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(direction);
        router.get(route('projects.index'), {...filters, per_page: perPage, sort: field, direction, view: viewMode}, {
            preserveState: true,
            replace: true
        });
    };

    const clearFilters = () => {
        setFilters({ name: '', status: '', owner_id: '' });
        router.get(route('projects.index'), {per_page: perPage, view: viewMode});
    };

    const openModal = (mode: 'add' | 'edit', data: Project | null = null) => {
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

    const toggleArchive = (project: Project) => {
        router.patch(route('projects.archive', project.id), {}, { preserveScroll: true });
    };

    const progressOf = (project: Project) => {
        const total = project.tasks_count || 0;
        const done = project.completed_tasks_count || 0;
        return total > 0 ? Math.round((done / total) * 100) : 0;
    };

    const statusBadge = (status: string) => (
        <span className={`px-2 py-1 rounded-full text-sm ${
            status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
            {status === 'active' ? t('Active') : t('Archived')}
        </span>
    );

    const renderActions = (project: Project) => (
        <div className="flex gap-1">
            <TooltipProvider>
                {auth.user?.permissions?.includes('view-projects') && (
                    <Tooltip delayDuration={0}>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.visit(route('projects.show', project.id))}
                                className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                            >
                                <Eye className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{t('View')}</p>
                        </TooltipContent>
                    </Tooltip>
                )}
                {auth.user?.permissions?.includes('edit-projects') && (
                    <Tooltip delayDuration={0}>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => openModal('edit', project)} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700">
                                <Edit className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{t('Edit')}</p>
                        </TooltipContent>
                    </Tooltip>
                )}
                {auth.user?.permissions?.includes('archive-projects') && (
                    <Tooltip delayDuration={0}>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => toggleArchive(project)} className="h-8 w-8 p-0 text-amber-600 hover:text-amber-700">
                                {project.status === 'archived' ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{project.status === 'archived' ? t('Restore') : t('Archive')}</p>
                        </TooltipContent>
                    </Tooltip>
                )}
                {auth.user?.permissions?.includes('delete-projects') && (
                    <Tooltip delayDuration={0}>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openDeleteDialog(project.id)}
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
    );

    const tableColumns = [
        {
            key: 'name',
            header: t('Name'),
            sortable: true,
            render: (value: string, project: Project) => (
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: project.color }} />
                    <span className="font-medium">{value}</span>
                </div>
            )
        },
        {
            key: 'owner',
            header: t('Owner'),
            render: (_: any, project: Project) => project.owner?.name || '-'
        },
        {
            key: 'members',
            header: t('Members'),
            render: (_: any, project: Project) => project.members?.length || 0
        },
        {
            key: 'progress',
            header: t('Progress'),
            render: (_: any, project: Project) => (
                <div className="flex items-center gap-2 min-w-32">
                    <div className="h-2 flex-1 rounded-full bg-muted">
                        <div className="h-2 rounded-full bg-primary" style={{ width: `${progressOf(project)}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{project.completed_tasks_count || 0}/{project.tasks_count || 0}</span>
                </div>
            )
        },
        {
            key: 'end_date',
            header: t('End Date'),
            sortable: true,
            render: (value: string) => value ? formatDate(value, pageProps) : '-'
        },
        {
            key: 'status',
            header: t('Status'),
            sortable: true,
            render: (value: string) => statusBadge(value)
        },
        {
            key: 'actions',
            header: t('Actions'),
            render: (_: any, project: Project) => renderActions(project)
        }
    ];

    return (
        <AuthenticatedLayout
            breadcrumbs={[{label: t('Projects')}]}
            pageTitle={t('Manage Projects')}
            pageActions={
                <div className="flex gap-2">
                    <TooltipProvider>
                        {auth.user?.permissions?.includes('create-projects') && (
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
            <Head title={t('Projects')} />

            <Card className="shadow-sm">
                <CardContent className="p-3 sm:p-4 lg:p-6 border-b bg-gray-50/50">
                    <div className="flex flex-col gap-3 sm:gap-4">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                            <div className="flex-1 min-w-0">
                                <SearchInput
                                    value={filters.name}
                                    onChange={(value) => setFilters({...filters, name: value})}
                                    onSearch={handleFilter}
                                    placeholder={t('Search projects...')}
                                    className="w-full"
                                />
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <ListGridToggle
                                    currentView={viewMode}
                                    routeName="projects.index"
                                    filters={{...filters, per_page: perPage}}
                                />
                                <PerPageSelector
                                    routeName="projects.index"
                                    filters={{...filters, view: viewMode}}
                                    className="w-28 sm:w-32"
                                />
                                <div className="relative">
                                    <FilterButton
                                        showFilters={showFilters}
                                        onToggle={() => setShowFilters(!showFilters)}
                                    />
                                    {(() => {
                                        const activeFilters = [filters.status, filters.owner_id].filter(Boolean).length;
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('Status')}</label>
                                <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('Filter by status')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">{t('Active')}</SelectItem>
                                        <SelectItem value="archived">{t('Archived')}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('Owner')}</label>
                                <Select value={filters.owner_id} onValueChange={(value) => setFilters({...filters, owner_id: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('Filter by owner')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {users.map((user) => (
                                            <SelectItem key={user.id} value={user.id.toString()}>{user.name}</SelectItem>
                                        ))}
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
                    {viewMode === 'list' ? (
                        <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 max-h-[70vh] rounded-none w-full">
                            <div className="min-w-[800px]">
                            <DataTable
                                data={projects.data}
                                columns={tableColumns}
                                onSort={handleSort}
                                sortKey={sortField}
                                sortDirection={sortDirection as 'asc' | 'desc'}
                                className="rounded-none"
                                emptyState={
                                    <NoRecordsFound
                                        icon={FolderKanban}
                                        title={t('No projects found')}
                                        description={t('Get started by creating your first project.')}
                                        hasFilters={!!(filters.name || filters.status || filters.owner_id)}
                                        onClearFilters={clearFilters}
                                        createPermission="create-projects"
                                        onCreateClick={() => openModal('add')}
                                        createButtonText={t('Create Project')}
                                        className="h-auto"
                                    />
                                }
                            />
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-auto max-h-[70vh] p-4">
                            {projects.data.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {projects.data.map((project) => (
                                        <Card key={project.id} className="border border-gray-200 dark:border-gray-700">
                                            <div className="p-4">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: project.color }} />
                                                        <h3 className="font-semibold text-sm break-words leading-tight text-gray-900 dark:text-gray-100">{project.name}</h3>
                                                    </div>
                                                    {statusBadge(project.status)}
                                                </div>

                                                <div className="space-y-2 mb-3 text-xs">
                                                    <div>
                                                        <p className="text-gray-500 dark:text-gray-400 mb-1">{t('Owner')}</p>
                                                        <p className="font-medium text-gray-900 dark:text-gray-100">{project.owner?.name || '-'}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-500 dark:text-gray-400 mb-1">{t('Progress')}</p>
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-2 flex-1 rounded-full bg-muted">
                                                                <div className="h-2 rounded-full bg-primary" style={{ width: `${progressOf(project)}%` }} />
                                                            </div>
                                                            <span className="text-muted-foreground">{project.completed_tasks_count || 0}/{project.tasks_count || 0}</span>
                                                        </div>
                                                    </div>
                                                    {project.end_date && (
                                                        <div>
                                                            <p className="text-gray-500 dark:text-gray-400 mb-1">{t('End Date')}</p>
                                                            <p className="font-medium text-gray-900 dark:text-gray-100">{formatDate(project.end_date, pageProps)}</p>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex justify-end gap-1 pt-2 border-t border-gray-200 dark:border-gray-700">
                                                    {renderActions(project)}
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <NoRecordsFound
                                    icon={FolderKanban}
                                    title={t('No projects found')}
                                    description={t('Get started by creating your first project.')}
                                    hasFilters={!!(filters.name || filters.status || filters.owner_id)}
                                    onClearFilters={clearFilters}
                                    createPermission="create-projects"
                                    onCreateClick={() => openModal('add')}
                                    createButtonText={t('Create Project')}
                                />
                            )}
                        </div>
                    )}
                </CardContent>

                <CardContent className="px-2 sm:px-4 py-2 border-t bg-gray-50/30 overflow-x-auto">
                    <Pagination
                        data={projects}
                        routeName="projects.index"
                        filters={{...filters, per_page: perPage, view: viewMode}}
                    />
                </CardContent>
            </Card>

            <Dialog open={modalState.isOpen} onOpenChange={closeModal}>
                {modalState.mode === 'add' && (
                    <Create onSuccess={closeModal} users={users} />
                )}
                {modalState.mode === 'edit' && modalState.data && (
                    <EditProject
                        project={modalState.data}
                        users={users}
                        onSuccess={closeModal}
                    />
                )}
            </Dialog>

            <ConfirmationDialog
                open={deleteState.isOpen}
                onOpenChange={closeDeleteDialog}
                title={t('Delete Project')}
                message={deleteState.message}
                confirmText={t('Delete')}
                onConfirm={confirmDelete}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
