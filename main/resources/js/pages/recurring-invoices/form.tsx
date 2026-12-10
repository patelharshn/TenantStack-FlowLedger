import { useRef } from 'react';
import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { DatePicker } from '@/components/ui/date-picker';
import { Repeater, RepeaterField, RepeaterItem } from '@/components/ui/repeater';
import InputError from '@/components/ui/input-error';
import { RecurringFormProps, RecurringFormData, RecurringFormLine } from './types';

const newLine = (taxId = 'none'): RecurringFormLine => ({
    id: Math.random().toString(36).substring(2, 9),
    item_id: '',
    description: '',
    qty: '1',
    price: '0',
    tax_id: taxId
});

/**
 * Shared dialog body for creating and editing a recurring invoice schedule.
 */
export default function RecurringForm({ clients, items, taxes, defaults, recurring, onSuccess }: RecurringFormProps) {
    const { t } = useTranslation();
    const repeaterRef = useRef<any>(null);
    const template = recurring?.template_data;

    const { data, setData, post, put, processing, errors, transform } = useForm<RecurringFormData>({
        client_id: recurring ? recurring.client_id.toString() : '',
        frequency: recurring?.frequency || 'monthly',
        next_run_date: recurring ? recurring.next_run_date : new Date().toISOString().slice(0, 10),
        end_date: recurring?.end_date || '',
        auto_send: recurring ? recurring.auto_send : false,
        status: recurring?.status === 'paused' ? 'paused' : 'active',
        due_days: (template?.due_days ?? defaults.due_days).toString(),
        discount_type: template?.discount_type || 'fixed',
        discount_value: (template?.discount_value ?? 0).toString(),
        notes: template?.notes || '',
        terms: recurring ? (template?.terms || '') : (defaults.terms || ''),
        items: template?.items && template.items.length > 0
            ? template.items.map((line) => ({
                id: Math.random().toString(36).substring(2, 9),
                item_id: line.item_id ? line.item_id.toString() : '',
                description: line.description,
                qty: Number(line.qty).toString(),
                price: Number(line.price).toString(),
                tax_id: line.tax_id ? line.tax_id.toString() : 'none'
            }))
            : [newLine(defaults.tax_id ? defaults.tax_id.toString() : 'none')]
    });

    transform((formData) => ({
        ...formData,
        end_date: formData.end_date || null,
        due_days: Number(formData.due_days) || 0,
        items: formData.items.map((line) => ({
            item_id: line.item_id && line.item_id !== 'custom' ? line.item_id : null,
            description: line.description,
            qty: Number(line.qty),
            price: Number(line.price),
            tax_id: line.tax_id && line.tax_id !== 'none' ? line.tax_id : null
        }))
    }));

    const fields: RepeaterField[] = [
        {
            name: 'item_id',
            label: t('Item'),
            type: 'select',
            placeholder: t('Select item'),
            options: [{ value: 'custom', label: t('Custom item') }, ...items.map((item) => ({ value: item.id.toString(), label: item.name }))],
            layout: { className: 'md:col-span-3' }
        },
        {
            name: 'description',
            label: t('Description'),
            type: 'text',
            placeholder: t('Enter description'),
            required: true,
            layout: { className: 'md:col-span-3' }
        },
        {
            name: 'qty',
            label: t('Qty'),
            type: 'number',
            required: true,
            layout: { className: 'md:col-span-1' }
        },
        {
            name: 'price',
            label: t('Price'),
            type: 'number',
            required: true,
            layout: { className: 'md:col-span-2' }
        },
        {
            name: 'tax_id',
            label: t('Tax'),
            type: 'select',
            placeholder: t('Select tax'),
            options: [{ value: 'none', label: t('No tax') }, ...taxes.map((tax) => ({ value: tax.id.toString(), label: `${tax.name} (${Number(tax.rate)}%)` }))],
            layout: { className: 'md:col-span-3' }
        }
    ];

    const handleLinesChange = (lines: RepeaterItem[]) => {
        const updated = lines.map((line) => {
            const previous = data.items.find((p) => p.id === line.id);
            if (!previous) {
                return { ...newLine(), ...line, qty: line.qty || '1', price: line.price || '0', tax_id: line.tax_id || 'none' } as RecurringFormLine;
            }
            if (line.item_id !== previous.item_id && line.item_id && line.item_id !== 'custom') {
                const catalog = items.find((item) => item.id.toString() === line.item_id);
                if (catalog) {
                    return {
                        ...line,
                        description: catalog.description ? `${catalog.name} - ${catalog.description}` : catalog.name,
                        price: Number(catalog.unit_price).toString(),
                        tax_id: catalog.tax_id ? catalog.tax_id.toString() : 'none'
                    } as RecurringFormLine;
                }
            }
            return line as RecurringFormLine;
        });
        setData('items', updated);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (repeaterRef.current && !repeaterRef.current.validate()) {
            return;
        }
        const options = { onSuccess: () => onSuccess() };
        if (recurring) {
            put(route('recurring-invoices.update', recurring.id), options);
        } else {
            post(route('recurring-invoices.store'), options);
        }
    };

    const lineErrors = Object.entries(errors).filter(([key]) => key.startsWith('items')).map(([, message]) => message as string);

    return (
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{recurring ? t('Edit Recurring Invoice') : t('Create Recurring Invoice')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="client_id">{t('Client')}</Label>
                        <Select value={data.client_id} onValueChange={(value) => setData('client_id', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('Select client')} />
                            </SelectTrigger>
                            <SelectContent>
                                {clients.map((client) => (
                                    <SelectItem key={client.id} value={client.id.toString()}>{client.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.client_id} />
                    </div>

                    <div>
                        <Label htmlFor="frequency">{t('Frequency')}</Label>
                        <Select value={data.frequency} onValueChange={(value) => setData('frequency', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('Select frequency')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="weekly">{t('Weekly')}</SelectItem>
                                <SelectItem value="monthly">{t('Monthly')}</SelectItem>
                                <SelectItem value="quarterly">{t('Quarterly')}</SelectItem>
                                <SelectItem value="yearly">{t('Yearly')}</SelectItem>
                            </SelectContent>
                        </Select>
                        <InputError message={errors.frequency} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <Label htmlFor="next_run_date">{t('Next Run Date')}</Label>
                        <DatePicker value={data.next_run_date} onChange={(value) => setData('next_run_date', value)} />
                        <InputError message={errors.next_run_date} />
                    </div>
                    <div>
                        <Label htmlFor="end_date">{t('End Date')}</Label>
                        <DatePicker value={data.end_date} onChange={(value) => setData('end_date', value)} />
                        <InputError message={errors.end_date} />
                    </div>
                    <div>
                        <Label htmlFor="due_days">{t('Due Days')}</Label>
                        <Input id="due_days" type="number" min="0" max="365" value={data.due_days} onChange={(e) => setData('due_days', e.target.value)} />
                        <InputError message={errors.due_days} />
                    </div>
                </div>

                <div>
                    <Label>{t('Line Items')}</Label>
                    <Repeater
                        ref={repeaterRef}
                        fields={fields}
                        value={data.items}
                        onChange={handleLinesChange}
                        addButtonText={t('Add Line Item')}
                        deleteTooltipText={t('Remove')}
                        minItems={1}
                        layout={{ type: 'custom', className: 'grid grid-cols-1 md:grid-cols-12 gap-3' }}
                    />
                    {lineErrors.map((message, index) => (
                        <InputError key={index} message={message} />
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="discount_type">{t('Discount Type')}</Label>
                        <Select value={data.discount_type} onValueChange={(value: 'fixed' | 'percent') => setData('discount_type', value)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="fixed">{t('Fixed')}</SelectItem>
                                <SelectItem value="percent">{t('Percent')}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="discount_value">{t('Discount')}</Label>
                        <Input id="discount_value" type="number" min="0" step="0.01" value={data.discount_value} onChange={(e) => setData('discount_value', e.target.value)} />
                        <InputError message={errors.discount_value} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="notes">{t('Notes')}</Label>
                        <Textarea id="notes" rows={3} value={data.notes} onChange={(e) => setData('notes', e.target.value)} placeholder={t('Enter notes')} />
                    </div>
                    <div>
                        <Label htmlFor="terms">{t('Terms')}</Label>
                        <Textarea id="terms" rows={3} value={data.terms} onChange={(e) => setData('terms', e.target.value)} placeholder={t('Enter terms')} />
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-2">
                        <Switch id="auto_send" checked={data.auto_send} onCheckedChange={(checked) => setData('auto_send', checked)} />
                        <Label htmlFor="auto_send">{t('Send automatically by email')}</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Switch id="status" checked={data.status === 'active'} onCheckedChange={(checked) => setData('status', checked ? 'active' : 'paused')} />
                        <Label htmlFor="status">{t('Active')}</Label>
                    </div>
                </div>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? (recurring ? t('Updating...') : t('Creating...')) : (recurring ? t('Update') : t('Create'))}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
