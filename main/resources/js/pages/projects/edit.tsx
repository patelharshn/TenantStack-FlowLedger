import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import ProjectFormFields from './form';
import { EditProjectProps, ProjectFormData } from './types';

export default function EditProject({ project, users, onSuccess }: EditProjectProps) {
    const { t } = useTranslation();

    const { data, setData, put, processing, errors } = useForm<ProjectFormData>({
        name: project.name,
        description: project.description || '',
        color: project.color || '#3b82f6',
        start_date: project.start_date || '',
        end_date: project.end_date || '',
        owner_id: project.owner_id ? project.owner_id.toString() : '',
        member_ids: project.member_ids || []
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('projects.update', project.id), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{t('Edit Project')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <ProjectFormFields data={data} setData={setData as any} errors={errors} users={users} />

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Updating...') : t('Update')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
