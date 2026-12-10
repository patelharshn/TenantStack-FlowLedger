import { useForm, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import ProjectFormFields from './form';
import { CreateProjectProps, ProjectFormData } from './types';

export default function Create({ onSuccess, users }: CreateProjectProps) {
    const { t } = useTranslation();
    const { auth } = usePage<any>().props;

    const { data, setData, post, processing, errors } = useForm<ProjectFormData>({
        name: '',
        description: '',
        color: '#3b82f6',
        start_date: '',
        end_date: '',
        owner_id: auth?.user?.id ? auth.user.id.toString() : '',
        member_ids: []
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('projects.store'), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{t('Create Project')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <ProjectFormFields data={data} setData={setData as any} errors={errors} users={users} />

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Creating...') : t('Create')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
