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
import { EditItemProps, EditItemFormData as ItemFormData } from './types';

export default function EditItem({ item, taxes, onSuccess }: EditItemProps) {
    const { t } = useTranslation();

    const { data, setData, put, processing, errors } = useForm<ItemFormData>({
        name: item.name,
        description: item.description || '',
        unit_price: Number(item.unit_price),
        tax_id: item.tax_id ? item.tax_id.toString() : '',
        unit: item.unit || ''
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('items.update', item.id), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{t('Edit Item')}</DialogTitle>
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
                            placeholder={t('Enter item name')}
                            required
                        />
                        <InputError message={errors.name} />
                    </div>
                    <div>
                        <Label htmlFor="unit_price">{t('Unit Price')}</Label>
                        <Input
                            id="unit_price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={data.unit_price}
                            onChange={(e) => setData('unit_price', parseFloat(e.target.value) || 0)}
                            placeholder={t('Enter unit price')}
                            required
                        />
                        <InputError message={errors.unit_price} />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="unit">{t('Unit')}</Label>
                        <Input
                            id="unit"
                            type="text"
                            value={data.unit}
                            onChange={(e) => setData('unit', e.target.value)}
                            placeholder={t('e.g. hour, piece')}
                        />
                        <InputError message={errors.unit} />
                    </div>
                    <div>
                        <Label htmlFor="tax_id">{t('Tax')}</Label>
                        <Select value={data.tax_id ? data.tax_id.toString() : 'none'} onValueChange={(value) => setData('tax_id', value === 'none' ? '' : value)}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('Select tax')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">{t('No tax')}</SelectItem>
                                {taxes.map((tax) => (
                                    <SelectItem key={tax.id} value={tax.id.toString()}>{tax.name} ({Number(tax.rate)}%)</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.tax_id} />
                    </div>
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
