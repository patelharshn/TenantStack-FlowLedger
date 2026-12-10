import { useForm, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import InputError from '@/components/ui/input-error';
import { Task, TaskFormData, TaskFormProject, TaskLabel } from '../projects/types';

interface TaskFormProps {
    task?: Task | null;
    projects: TaskFormProject[];
    labels: TaskLabel[];
    fixedProjectId?: number;
    defaultListId?: number;
    onSuccess: () => void;
}

export default function TaskForm({ task, projects, labels, fixedProjectId, defaultListId, onSuccess }: TaskFormProps) {
    const { t } = useTranslation();
    const { auth } = usePage<any>().props;
    const isEdit = !!task;
    const canAssign = auth.user?.permissions?.includes('assign-tasks');

    const initialProjectId = task ? task.project_id : (fixedProjectId ?? projects[0]?.id);
    const initialProject = projects.find((project) => project.id === initialProjectId);

    const { data, setData, post, put, processing, errors, transform } = useForm<TaskFormData>({
        project_id: initialProjectId ? initialProjectId.toString() : '',
        task_list_id: task
            ? task.task_list_id.toString()
            : (defaultListId ?? initialProject?.lists[0]?.id)?.toString() || '',
        title: task?.title || '',
        description: task?.description || '',
        priority: task?.priority || 'medium',
        due_date: task?.due_date || '',
        assigned_to: task?.assigned_to ? task.assigned_to.toString() : 'none',
        label_ids: task?.label_ids || []
    });

    const selectedProject = projects.find((project) => project.id.toString() === data.project_id);

    const changeProject = (value: string) => {
        const project = projects.find((item) => item.id.toString() === value);
        setData((previous) => ({
            ...previous,
            project_id: value,
            task_list_id: project?.lists[0]?.id.toString() || '',
            assigned_to: 'none'
        }));
    };

    const toggleLabel = (id: number, checked: boolean) => {
        setData('label_ids', checked ? [...data.label_ids, id] : data.label_ids.filter((item) => item !== id));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            onSuccess: () => {
                onSuccess();
            }
        };

        transform((formData) => ({
            ...formData,
            assigned_to: formData.assigned_to === 'none' ? '' : formData.assigned_to
        }));

        if (isEdit && task) {
            put(route('tasks.update', task.id), options);
        } else {
            post(route('tasks.store'), options);
        }
    };

    return (
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{isEdit ? t('Edit Task') : t('Create Task')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Label htmlFor="title">{t('Title')}</Label>
                    <Input
                        id="title"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        placeholder={t('Enter task title')}
                        required
                    />
                    <InputError message={errors.title} />
                </div>

                <div>
                    <Label htmlFor="description">{t('Description')}</Label>
                    <Textarea
                        id="description"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder={t('Enter description')}
                        rows={3}
                    />
                    <InputError message={errors.description} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {!isEdit && !fixedProjectId && (
                        <div>
                            <Label>{t('Project')}</Label>
                            <Select value={data.project_id} onValueChange={changeProject}>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('Select project')} />
                                </SelectTrigger>
                                <SelectContent>
                                    {projects.map((project) => (
                                        <SelectItem key={project.id} value={project.id.toString()}>{project.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.project_id} />
                        </div>
                    )}

                    <div>
                        <Label>{t('List')}</Label>
                        <Select value={data.task_list_id} onValueChange={(value) => setData('task_list_id', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('Select list')} />
                            </SelectTrigger>
                            <SelectContent>
                                {(selectedProject?.lists || []).map((list) => (
                                    <SelectItem key={list.id} value={list.id.toString()}>{list.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.task_list_id} />
                    </div>

                    <div>
                        <Label>{t('Priority')}</Label>
                        <Select value={data.priority} onValueChange={(value) => setData('priority', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('Select priority')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="low">{t('Low')}</SelectItem>
                                <SelectItem value="medium">{t('Medium')}</SelectItem>
                                <SelectItem value="high">{t('High')}</SelectItem>
                                <SelectItem value="urgent">{t('Urgent')}</SelectItem>
                            </SelectContent>
                        </Select>
                        <InputError message={errors.priority} />
                    </div>

                    <div>
                        <Label>{t('Due Date')}</Label>
                        <DatePicker
                            value={data.due_date}
                            onChange={(value) => setData('due_date', value)}
                        />
                        <InputError message={errors.due_date} />
                    </div>

                    {canAssign && (
                        <div>
                            <Label>{t('Assignee')}</Label>
                            <Select value={data.assigned_to} onValueChange={(value) => setData('assigned_to', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('Select assignee')} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">{t('Unassigned')}</SelectItem>
                                    {(selectedProject?.assignees || []).map((user) => (
                                        <SelectItem key={user.id} value={user.id.toString()}>{user.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.assigned_to} />
                        </div>
                    )}
                </div>

                <div>
                    <Label>{t('Labels')}</Label>
                    <div className="flex flex-wrap gap-3 rounded-md border p-2">
                        {labels.length === 0 && (
                            <p className="text-sm text-muted-foreground">{t('No labels found')}</p>
                        )}
                        {labels.map((label) => (
                            <div key={label.id} className="flex items-center gap-2">
                                <Checkbox
                                    id={`label-${label.id}`}
                                    checked={data.label_ids.includes(label.id)}
                                    onCheckedChange={(checked) => toggleLabel(label.id, checked === true)}
                                />
                                <Label htmlFor={`label-${label.id}`} className="font-normal">
                                    <span className="px-2 py-0.5 rounded-full text-xs text-white" style={{ backgroundColor: label.color }}>
                                        {label.name}
                                    </span>
                                </Label>
                            </div>
                        ))}
                    </div>
                    <InputError message={errors.label_ids} />
                </div>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {isEdit
                            ? (processing ? t('Updating...') : t('Update'))
                            : (processing ? t('Creating...') : t('Create'))}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
