import { createContext, useContext, useMemo, useState } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { useDeleteHandler } from '@/hooks/useDeleteHandler';
import AuthenticatedLayout from "@/layouts/authenticated-layout";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Plus, Edit, Trash2, Eye, Users, Archive, ArchiveRestore, ListPlus, CheckCircle2, Circle, CalendarDays, User as UserIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate } from '@/utils/helpers';
import { ListGridToggle } from '@/components/ui/list-grid-toggle';
import KanbanBoard, { KanbanTask } from '@/components/kanban-board';
import NoRecordsFound from '@/components/no-records-found';
import TaskForm from '../tasks/task-form';
import TaskDetails from '../tasks/task-details';
import ListForm from './list-form';
import MembersForm from './members-form';

import { Task, TaskList, ProjectShowProps } from './types';

const priorityClasses: Record<string, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800'
};

const columnColors = ['#64748b', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

interface BoardActions {
    canMove: boolean;
    canDelete: boolean;
    openDetails: (task: Task) => void;
    deleteTask: (task: Task) => void;
    pageProps: Record<string, any>;
}

const BoardActionsContext = createContext<BoardActions | null>(null);

function TaskCard({ task }: { task: KanbanTask }) {
    const { t } = useTranslation();
    const actions = useContext(BoardActionsContext);
    const raw: Task = task.raw;

    if (!actions) {
        return null;
    }

    return (
        <div
            draggable={actions.canMove}
            onDragStart={(e) => {
                e.dataTransfer.setData('application/json', JSON.stringify({ taskId: task.id }));
                e.dataTransfer.effectAllowed = 'move';
            }}
            onClick={() => actions.openDetails(raw)}
            className="mb-2 cursor-pointer rounded-lg border bg-card p-3 shadow-sm hover:shadow-md transition-shadow"
        >
            <div className="flex items-start justify-between gap-2">
                <p className={`text-sm font-medium break-words ${raw.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                    {raw.title}
                </p>
                {actions.canDelete && (
                    <button
                        type="button"
                        className="text-destructive"
                        onClick={(e) => {
                            e.stopPropagation();
                            actions.deleteTask(raw);
                        }}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                )}
            </div>

            {raw.labels.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                    {raw.labels.map((label) => (
                        <span key={label.id} className="px-2 py-0.5 rounded-full text-[10px] text-white" style={{ backgroundColor: label.color }}>
                            {label.name}
                        </span>
                    ))}
                </div>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className={`px-2 py-0.5 rounded-full font-medium ${priorityClasses[raw.priority]}`}>
                    {t(raw.priority.charAt(0).toUpperCase() + raw.priority.slice(1))}
                </span>
                {raw.due_date && (
                    <span className="flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDate(raw.due_date, actions.pageProps)}
                    </span>
                )}
                {raw.assignee && (
                    <span className="flex items-center gap-1">
                        <UserIcon className="h-3 w-3" />
                        {raw.assignee.name}
                    </span>
                )}
            </div>
        </div>
    );
}

type TaskDialogState = { mode: 'add' | 'edit' | 'view' | ''; taskId: number | null; listId: number | null };

export default function Show() {
    const { t } = useTranslation();
    const { project, lists, tasks, assignees, labels, users, auth, ...pageProps } = usePage<ProjectShowProps>().props;
    const urlParams = new URLSearchParams(window.location.search);
    const permissions: string[] = auth.user?.permissions || [];

    const viewMode: 'list' | 'grid' = urlParams.get('view') === 'list' ? 'list' : 'grid';
    const isArchived = project.status === 'archived';

    const [taskDialog, setTaskDialog] = useState<TaskDialogState>({ mode: '', taskId: null, listId: null });
    const [listDialog, setListDialog] = useState<{ isOpen: boolean; list: TaskList | null }>({ isOpen: false, list: null });
    const [membersOpen, setMembersOpen] = useState(false);

    useFlashMessages();

    const { deleteState, openDeleteDialog, closeDeleteDialog, confirmDelete } = useDeleteHandler({
        routeName: 'tasks.destroy',
        defaultMessage: t('Are you sure you want to delete this task?')
    });

    const listDelete = useDeleteHandler({
        routeName: 'task-lists.destroy',
        defaultMessage: t('Are you sure you want to delete this list?')
    });

    const activeTask = tasks.find((task) => task.id === taskDialog.taskId) || null;

    const formProjects = useMemo(() => [{
        id: project.id,
        name: project.name,
        lists,
        assignees
    }], [project.id, project.name, lists, assignees]);

    const columns = lists.map((list, index) => ({
        id: list.id.toString(),
        title: list.name,
        color: list.is_done ? '#16a34a' : columnColors[index % columnColors.length]
    }));

    const kanbanTasks = useMemo(() => {
        const grouped: Record<string, KanbanTask[]> = {};
        lists.forEach((list) => {
            grouped[list.id.toString()] = [];
        });
        tasks.forEach((task) => {
            const key = task.task_list_id.toString();
            if (!grouped[key]) {
                grouped[key] = [];
            }
            grouped[key].push({
                id: task.id,
                title: task.title,
                priority: task.priority,
                due_date: task.due_date,
                assigned_to: task.assignee ? { name: task.assignee.name } : null,
                raw: task
            });
        });
        return grouped;
    }, [lists, tasks]);

    const closeTaskDialog = () => setTaskDialog({ mode: '', taskId: null, listId: null });

    const handleMove = (taskId: number, _from: string, to: string) => {
        const task = tasks.find((item) => item.id === taskId);
        if (!task || task.task_list_id.toString() === to) {
            return;
        }
        router.post(route('tasks.move', taskId), { task_list_id: to }, { preserveScroll: true });
    };

    const toggleComplete = (task: Task) => {
        router.patch(route('tasks.toggle-complete', task.id), {}, { preserveScroll: true });
    };

    const toggleArchive = () => {
        router.patch(route('projects.archive', project.id), {}, { preserveScroll: true });
    };

    const listName = (id: number) => lists.find((list) => list.id === id)?.name || '-';

    const boardActions: BoardActions = {
        canMove: permissions.includes('move-tasks') && !isArchived,
        canDelete: permissions.includes('delete-tasks') && !isArchived,
        openDetails: (task) => setTaskDialog({ mode: 'view', taskId: task.id, listId: null }),
        deleteTask: (task) => openDeleteDialog(task.id),
        pageProps
    };

    const kanbanActions = (columnId: string) => {
        const list = lists.find((item) => item.id.toString() === columnId) || null;
        return (
            <div className="flex items-center gap-1">
                <TooltipProvider>
                    {permissions.includes('create-tasks') && !isArchived && (
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <button type="button" onClick={() => setTaskDialog({ mode: 'add', taskId: null, listId: Number(columnId) })}>
                                    <Plus className="h-4 w-4" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent><p>{t('Add Task')}</p></TooltipContent>
                        </Tooltip>
                    )}
                    {permissions.includes('edit-task-lists') && !isArchived && list && (
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <button type="button" onClick={() => setListDialog({ isOpen: true, list })}>
                                    <Edit className="h-3.5 w-3.5" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent><p>{t('Edit List')}</p></TooltipContent>
                        </Tooltip>
                    )}
                    {permissions.includes('delete-task-lists') && !isArchived && list && (
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <button type="button" onClick={() => listDelete.openDeleteDialog(list.id)}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent><p>{t('Delete List')}</p></TooltipContent>
                        </Tooltip>
                    )}
                </TooltipProvider>
            </div>
        );
    };

    const tableColumns = [
        {
            key: 'title',
            header: t('Title'),
            render: (value: string, task: Task) => (
                <span className={`font-medium ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>{value}</span>
            )
        },
        {
            key: 'task_list_id',
            header: t('List'),
            render: (value: number) => listName(value)
        },
        {
            key: 'assignee',
            header: t('Assignee'),
            render: (_: any, task: Task) => task.assignee?.name || t('Unassigned')
        },
        {
            key: 'priority',
            header: t('Priority'),
            render: (value: string) => (
                <span className={`px-2 py-1 rounded-full text-sm capitalize ${priorityClasses[value]}`}>
                    {t(value.charAt(0).toUpperCase() + value.slice(1))}
                </span>
            )
        },
        {
            key: 'due_date',
            header: t('Due Date'),
            render: (value: string) => value ? formatDate(value, pageProps) : '-'
        },
        {
            key: 'status',
            header: t('Status'),
            render: (value: string) => (
                <span className={`px-2 py-1 rounded-full text-sm ${value === 'completed' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {value === 'completed' ? t('Completed') : t('Open')}
                </span>
            )
        },
        {
            key: 'actions',
            header: t('Actions'),
            render: (_: any, task: Task) => (
                <div className="flex gap-1">
                    <TooltipProvider>
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => setTaskDialog({ mode: 'view', taskId: task.id, listId: null })} className="h-8 w-8 p-0 text-green-600 hover:text-green-700">
                                    <Eye className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>{t('View')}</p></TooltipContent>
                        </Tooltip>
                        {permissions.includes('complete-tasks') && !isArchived && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => toggleComplete(task)} className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700">
                                        {task.status === 'completed' ? <Circle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{task.status === 'completed' ? t('Reopen') : t('Complete')}</p></TooltipContent>
                            </Tooltip>
                        )}
                        {permissions.includes('edit-tasks') && !isArchived && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => setTaskDialog({ mode: 'edit', taskId: task.id, listId: null })} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{t('Edit')}</p></TooltipContent>
                            </Tooltip>
                        )}
                        {permissions.includes('delete-tasks') && !isArchived && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(task.id)} className="h-8 w-8 p-0 text-destructive hover:text-destructive">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{t('Delete')}</p></TooltipContent>
                            </Tooltip>
                        )}
                    </TooltipProvider>
                </div>
            )
        }
    ];

    return (
        <AuthenticatedLayout
            breadcrumbs={[{label: t('Projects'), url: route('projects.index')}, {label: project.name}]}
            pageTitle={project.name}
            pageActions={
                <div className="flex gap-2">
                    <TooltipProvider>
                        {permissions.includes('create-tasks') && !isArchived && lists.length > 0 && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button size="sm" onClick={() => setTaskDialog({ mode: 'add', taskId: null, listId: lists[0].id })}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{t('Add Task')}</p></TooltipContent>
                            </Tooltip>
                        )}
                        {permissions.includes('create-task-lists') && !isArchived && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button size="sm" variant="outline" onClick={() => setListDialog({ isOpen: true, list: null })}>
                                        <ListPlus className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{t('Add List')}</p></TooltipContent>
                            </Tooltip>
                        )}
                        {permissions.includes('edit-projects') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button size="sm" variant="outline" onClick={() => setMembersOpen(true)}>
                                        <Users className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{t('Members')}</p></TooltipContent>
                            </Tooltip>
                        )}
                        {permissions.includes('archive-projects') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button size="sm" variant="outline" onClick={toggleArchive}>
                                        {isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{isArchived ? t('Restore') : t('Archive')}</p></TooltipContent>
                            </Tooltip>
                        )}
                    </TooltipProvider>
                </div>
            }
        >
            <Head title={project.name} />

            <Card className="shadow-sm">
                <CardContent className="p-3 sm:p-4 lg:p-6 border-b bg-gray-50/50">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <span className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                            <div className="min-w-0">
                                <p className="text-sm text-muted-foreground break-words">{project.description || t('No description')}</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {t('Owner')}: {project.owner?.name || '-'}
                                    {project.end_date ? ` · ${t('Due')}: ${formatDate(project.end_date, pageProps)}` : ''}
                                    {isArchived ? ` · ${t('Archived')}` : ''}
                                </p>
                            </div>
                        </div>
                        <ListGridToggle
                            currentView={viewMode}
                            routeName="projects.show"
                            routeParams={[project.id]}
                        />
                    </div>
                </CardContent>

                <CardContent className="p-3 sm:p-4">
                    {viewMode === 'grid' ? (
                        lists.length > 0 ? (
                            <BoardActionsContext.Provider value={boardActions}>
                                <KanbanBoard
                                    tasks={kanbanTasks}
                                    columns={columns}
                                    onMove={handleMove}
                                    kanbanActions={kanbanActions}
                                    taskCard={TaskCard}
                                />
                            </BoardActionsContext.Provider>
                        ) : (
                            <NoRecordsFound
                                icon={ListPlus}
                                title={t('No lists found')}
                                description={t('Create a list to start adding tasks.')}
                                createPermission="create-task-lists"
                                onCreateClick={() => setListDialog({ isOpen: true, list: null })}
                                createButtonText={t('Add List')}
                            />
                        )
                    ) : (
                        <div className="overflow-y-auto max-h-[70vh] w-full">
                            <div className="min-w-[800px]">
                                <DataTable
                                    data={tasks}
                                    columns={tableColumns}
                                    className="rounded-none"
                                    emptyState={
                                        <NoRecordsFound
                                            icon={CheckCircle2}
                                            title={t('No tasks found')}
                                            description={t('Get started by creating your first task.')}
                                            createPermission="create-tasks"
                                            onCreateClick={() => lists.length > 0 && setTaskDialog({ mode: 'add', taskId: null, listId: lists[0].id })}
                                            createButtonText={t('Add Task')}
                                            className="h-auto"
                                        />
                                    }
                                />
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={taskDialog.mode !== ''} onOpenChange={closeTaskDialog}>
                {taskDialog.mode === 'add' && (
                    <TaskForm
                        projects={formProjects}
                        labels={labels}
                        fixedProjectId={project.id}
                        defaultListId={taskDialog.listId ?? undefined}
                        onSuccess={closeTaskDialog}
                    />
                )}
                {taskDialog.mode === 'edit' && activeTask && (
                    <TaskForm
                        task={activeTask}
                        projects={formProjects}
                        labels={labels}
                        fixedProjectId={project.id}
                        onSuccess={closeTaskDialog}
                    />
                )}
                {taskDialog.mode === 'view' && activeTask && (
                    <TaskDetails
                        task={activeTask}
                        onEdit={(task) => setTaskDialog({ mode: 'edit', taskId: task.id, listId: null })}
                    />
                )}
            </Dialog>

            <Dialog open={listDialog.isOpen} onOpenChange={() => setListDialog({ isOpen: false, list: null })}>
                {listDialog.isOpen && (
                    <ListForm
                        projectId={project.id}
                        list={listDialog.list}
                        onSuccess={() => setListDialog({ isOpen: false, list: null })}
                    />
                )}
            </Dialog>

            <Dialog open={membersOpen} onOpenChange={setMembersOpen}>
                {membersOpen && (
                    <MembersForm project={project} users={users} onSuccess={() => setMembersOpen(false)} />
                )}
            </Dialog>

            <ConfirmationDialog
                open={deleteState.isOpen}
                onOpenChange={closeDeleteDialog}
                title={t('Delete Task')}
                message={deleteState.message}
                confirmText={t('Delete')}
                onConfirm={confirmDelete}
                variant="destructive"
            />

            <ConfirmationDialog
                open={listDelete.deleteState.isOpen}
                onOpenChange={listDelete.closeDeleteDialog}
                title={t('Delete List')}
                message={listDelete.deleteState.message}
                confirmText={t('Delete')}
                onConfirm={listDelete.confirmDelete}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
