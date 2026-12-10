import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import InputError from '@/components/ui/input-error';
import { EditTaxProps, EditTaxFormData as TaxFormData } from './types';

export default function EditTax({ tax, onSuccess }: EditTaxProps) {
    const { t } = useTranslation();

    const { data, setData, put, processing, errors } = useForm<TaxFormData>({
        name: tax.name,
        rate: Number(tax.rate),
        type: 'percent',
        is_default: tax.is_default
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('taxes.update', tax.id), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{t('Edit Tax')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="name">{t('Name')}</Label>
                        <Input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder={t('Enter tax name')}
                            required
                        />
                        <InputError message={errors.name} />
                    </div>
                    <div>
                        <Label htmlFor="rate">{t('Rate (%)')}</Label>
                        <Input
                            id="rate"
                            type="number"
                            step="0.01"
                            min="0"
                            value={data.rate}
                            onChange={(e) => setData('rate', parseFloat(e.target.value) || 0)}
                            placeholder={t('Enter tax rate')}
                            required
                        />
                        <InputError message={errors.rate} />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Switch
                        id="is_default"
                        checked={data.is_default}
                        onCheckedChange={(checked) => setData('is_default', checked)}
                    />
                    <Label htmlFor="is_default">{t('Set as default tax')}</Label>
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
