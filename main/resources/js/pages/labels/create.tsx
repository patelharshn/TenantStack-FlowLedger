import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ColorPicker } from '@/components/ui/color-picker';
import InputError from '@/components/ui/input-error';
import { CreateLabelProps, LabelFormData } from './types';

export default function Create({ onSuccess }: CreateLabelProps) {
    const { t } = useTranslation();

    const { data, setData, post, processing, errors } = useForm<LabelFormData>({
        name: '',
        color: '#6b7280'
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('labels.store'), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent className="max-w-md">
            <DialogHeader>
                <DialogTitle>{t('Create Label')}</DialogTitle>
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
                        {processing ? t('Creating...') : t('Create')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
