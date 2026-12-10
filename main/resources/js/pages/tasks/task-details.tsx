import { useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Paperclip, Trash2, Send, CheckCircle2, Circle, Edit } from 'lucide-react';
import { formatDate } from '@/utils/helpers';
import { Task } from '../projects/types';

interface TaskDetailsProps {
    task: Task;
    onEdit: (task: Task) => void;
}

const priorityClasses: Record<string, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800'
};

export default function TaskDetails({ task, onEdit }: TaskDetailsProps) {
    const { t } = useTranslation();
    const { auth, ...pageProps } = usePage<any>().props;
    const permissions: string[] = auth.user?.permissions || [];
    const fileInput = useRef<HTMLInputElement>(null);

    const [comment, setComment] = useState('');
    const [uploading, setUploading] = useState(false);
    const [processing, setProcessing] = useState(false);

    const addComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!comment.trim()) {
            return;
        }
        router.post(route('task-comments.store'), { task_id: task.id, comment }, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => setComment('')
        });
    };

    const deleteComment = (id: number) => {
        router.delete(route('task-comments.destroy', id), { preserveScroll: true });
    };

    const toggleComplete = () => {
        router.patch(route('tasks.toggle-complete', task.id), {}, { preserveScroll: true });
    };

    const removeAttachment = (id: number) => {
        router.delete(route('tasks.attachments.destroy', id), { preserveScroll: true });
    };

    const uploadFiles = async (files: FileList | null) => {
        if (!files || files.length === 0) {
            return;
        }

        const formData = new FormData();
        Array.from(files).forEach((file) => formData.append('files[]', file));

        setUploading(true);
        try {
            const response = await fetch(route('media.batch'), {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: formData,
                credentials: 'same-origin',
            });
            const result = await response.json();

            if (!response.ok) {
                toast.error(result.message || t('Upload failed'));
                return;
            }

            for (const media of result.data || []) {
                await new Promise<void>((resolve) => {
                    router.post(route('tasks.attachments.store', task.id), { media_id: media.id }, {
                        preserveScroll: true,
                        onFinish: () => resolve()
                    });
                });
            }
        } catch (error) {
            toast.error(t('Upload failed'));
        } finally {
            setUploading(false);
            if (fileInput.current) {
                fileInput.current.value = '';
            }
        }
    };

    const formatSize = (size: number) => size > 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;

    return (
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{task.title}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${priorityClasses[task.priority]}`}>
                        {t(task.priority.charAt(0).toUpperCase() + task.priority.slice(1))}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${task.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {task.status === 'completed' ? t('Completed') : t('Open')}
                    </span>
                    {task.labels.map((label) => (
                        <span key={label.id} className="px-2 py-0.5 rounded-full text-xs text-white" style={{ backgroundColor: label.color }}>
                            {label.name}
                        </span>
                    ))}
                    <div className="ms-auto flex gap-2">
                        {permissions.includes('complete-tasks') && (
                            <Button type="button" size="sm" variant="outline" onClick={toggleComplete}>
                                {task.status === 'completed' ? <Circle className="h-4 w-4 me-1" /> : <CheckCircle2 className="h-4 w-4 me-1" />}
                                {task.status === 'completed' ? t('Reopen') : t('Complete')}
                            </Button>
                        )}
                        {permissions.includes('edit-tasks') && (
                            <Button type="button" size="sm" variant="outline" onClick={() => onEdit(task)}>
                                <Edit className="h-4 w-4 me-1" />
                                {t('Edit')}
                            </Button>
                        )}
                    </div>
                </div>

                {task.description && (
                    <p className="text-sm whitespace-pre-wrap text-gray-700 dark:text-gray-300">{task.description}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                        <p className="text-muted-foreground">{t('Assignee')}</p>
                        <p className="font-medium">{task.assignee?.name || t('Unassigned')}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">{t('Due Date')}</p>
                        <p className="font-medium">{task.due_date ? formatDate(task.due_date, pageProps) : '-'}</p>
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-semibold">{t('Attachments')}</h4>
                        {permissions.includes('edit-tasks') && permissions.includes('create-media') && (
                            <>
                                <input
                                    ref={fileInput}
                                    type="file"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => uploadFiles(e.target.files)}
                                />
                                <Button type="button" size="sm" variant="outline" disabled={uploading} onClick={() => fileInput.current?.click()}>
                                    <Paperclip className="h-4 w-4 me-1" />
                                    {uploading ? t('Uploading...') : t('Attach File')}
                                </Button>
                            </>
                        )}
                    </div>
                    {(task.attachments || []).length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('No attachments')}</p>
                    ) : (
                        <ul className="space-y-1">
                            {(task.attachments || []).map((attachment) => (
                                <li key={attachment.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                                    <a href={attachment.url} target="_blank" rel="noreferrer" className="truncate text-primary hover:underline">
                                        {attachment.name}
                                    </a>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">{formatSize(attachment.size)}</span>
                                        {permissions.includes('edit-tasks') && (
                                            <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => removeAttachment(attachment.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {permissions.includes('view-task-comments') && (
                    <div>
                        <h4 className="text-sm font-semibold mb-2">{t('Comments')}</h4>
                        <div className="space-y-2 mb-3">
                            {(task.comments || []).length === 0 && (
                                <p className="text-sm text-muted-foreground">{t('No comments yet')}</p>
                            )}
                            {(task.comments || []).map((item) => (
                                <div key={item.id} className="rounded-md border p-3 text-sm">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium">{item.user?.name || t('Unknown')}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-muted-foreground">{formatDate(item.created_at, pageProps)}</span>
                                            {permissions.includes('delete-task-comments') && (item.user_id === auth.user.id || permissions.includes('manage-any-tasks')) && (
                                                <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => deleteComment(item.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                    <p className="whitespace-pre-wrap">{item.comment}</p>
                                </div>
                            ))}
                        </div>

                        {permissions.includes('create-task-comments') && (
                            <form onSubmit={addComment} className="flex gap-2">
                                <Textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder={t('Write a comment...')}
                                    rows={2}
                                />
                                <Button type="submit" size="sm" disabled={processing || !comment.trim()}>
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </DialogContent>
    );
}
