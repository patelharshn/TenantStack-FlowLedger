import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ColorPicker } from '@/components/ui/color-picker';
import InputError from '@/components/ui/input-error';
import { EditLabelProps, LabelFormData } from './types';

export default function EditLabel({ label, onSuccess }: EditLabelProps) {
    const { t } = useTranslation();

    const { data, setData, put, processing, errors } = useForm<LabelFormData>({
        name: label.name,
        color: label.color || '#6b7280'
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('labels.update', label.id), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent className="max-w-md">
            <DialogHeader>
                <DialogTitle>{t('Edit Label')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Label htmlFor="name">{t('Name')}</Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder={t('Enter label name')}
                        required
                    />
                    <InputError message={errors.name} />
                </div>

                <div>
                    <Label>{t('Color')}</Label>
                    <ColorPicker value={data.color} onChange={(value) => setData('color', value)} />
                    <InputError message={errors.color} />
                </div>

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
