import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import InputError from '@/components/ui/input-error';
import { TaskList } from './types';

interface ListFormProps {
    projectId: number;
    list?: TaskList | null;
    onSuccess: () => void;
}

export default function ListForm({ projectId, list, onSuccess }: ListFormProps) {
    const { t } = useTranslation();
    const isEdit = !!list;

    const { data, setData, post, put, processing, errors } = useForm({
        project_id: projectId,
        name: list?.name || '',
        is_done: list?.is_done || false
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess();
            }
        };

        if (isEdit && list) {
            put(route('task-lists.update', list.id), options);
        } else {
            post(route('task-lists.store'), options);
        }
    };

    return (
        <DialogContent className="max-w-md">
            <DialogHeader>
                <DialogTitle>{isEdit ? t('Edit List') : t('Create List')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Label htmlFor="name">{t('Name')}</Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder={t('Enter list name')}
                        required
                    />
                    <InputError message={errors.name} />
                </div>

                <div className="flex items-center gap-2">
                    <Switch
                        id="is_done"
                        checked={data.is_done}
                        onCheckedChange={(checked) => setData('is_done', checked)}
                    />
                    <Label htmlFor="is_done">{t('Tasks moved here are marked as completed')}</Label>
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
