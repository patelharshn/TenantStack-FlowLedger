import { useMemo, useRef } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { Repeater, RepeaterField, RepeaterItem } from '@/components/ui/repeater';
import InputError from '@/components/ui/input-error';
import { formatCurrency } from '@/utils/helpers';
import { InvoiceFormProps, InvoiceFormData, FormLine, routeGroup } from './types';

const newLine = (): FormLine => ({
    id: Math.random().toString(36).substring(2, 9),
    item_id: '',
    description: '',
    qty: '1',
    price: '0',
    tax_id: 'none'
});

/**
 * Live preview of the totals. The server recalculates everything on save (InvoiceCalculator).
 */
export const calculateTotals = (lines: FormLine[], taxes: { id: number; rate: number | string }[], discountType: string, discountValue: string) => {
    const rates: Record<string, number> = {};
    taxes.forEach((tax) => { rates[tax.id.toString()] = Number(tax.rate); });

    const rows = lines.map((line) => ({
        total: Math.round((Number(line.qty) || 0) * (Number(line.price) || 0) * 100) / 100,
        rate: rates[line.tax_id] || 0
    }));
    const subtotal = Math.round(rows.reduce((sum, row) => sum + row.total, 0) * 100) / 100;
    const value = Math.max(0, Number(discountValue) || 0);
    const discount = discountType === 'percent'
        ? Math.round(subtotal * Math.min(value, 100)) / 100
        : Math.round(Math.min(value, subtotal) * 100) / 100;
    const taxTotal = Math.round(rows.reduce((sum, row) => {
        const share = subtotal > 0 ? discount * (row.total / subtotal) : 0;
        return sum + Math.round(Math.max(0, row.total - share) * row.rate) / 100;
    }, 0) * 100) / 100;

    return { subtotal, discount, taxTotal, total: Math.max(0, Math.round((subtotal - discount + taxTotal) * 100) / 100) };
};

export default function InvoiceForm({ type, clients, items, taxes, defaults, invoice }: InvoiceFormProps) {
    const { t } = useTranslation();
    const { props } = usePage();
    const group = routeGroup(type);
    const isQuote = type === 'quote';
    const repeaterRef = useRef<any>(null);

    const today = new Date().toISOString().slice(0, 10);
    const addDays = (days: number) => {
        const d = new Date();
        d.setDate(d.getDate() + days);
        return d.toISOString().slice(0, 10);
    };

    const { data, setData, post, put, processing, errors, transform } = useForm<InvoiceFormData>({
        client_id: invoice ? invoice.client_id.toString() : '',
        issue_date: invoice ? invoice.issue_date : today,
        due_date: invoice ? (invoice.due_date || '') : addDays(defaults.due_days),
        discount_type: invoice ? invoice.discount_type : 'fixed',
        discount_value: invoice ? Number(invoice.discount_value).toString() : '0',
        notes: invoice?.notes || '',
        terms: invoice ? (invoice.terms || '') : (defaults.terms || ''),
        items: invoice && invoice.items && invoice.items.length > 0
            ? invoice.items.map((line) => ({
                id: Math.random().toString(36).substring(2, 9),
                item_id: line.item_id ? line.item_id.toString() : '',
                description: line.description,
                qty: Number(line.qty).toString(),
                price: Number(line.price).toString(),
                tax_id: line.tax_id ? line.tax_id.toString() : 'none'
            }))
            : [{ ...newLine(), tax_id: defaults.tax_id ? defaults.tax_id.toString() : 'none' }]
    });

    transform((formData) => ({
        ...formData,
        client_id: formData.client_id || null,
        due_date: formData.due_date || null,
        items: formData.items.map((line) => ({
            item_id: line.item_id || null,
            description: line.description,
            qty: Number(line.qty),
            price: Number(line.price),
            tax_id: line.tax_id && line.tax_id !== 'none' ? line.tax_id : null
        }))
    }));

    const totals = useMemo(
        () => calculateTotals(data.items, taxes, data.discount_type, data.discount_value),
        [data.items, data.discount_type, data.discount_value, taxes]
    );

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
            min: 0,
            step: 0.01,
            required: true,
            layout: { className: 'md:col-span-1' }
        },
        {
            name: 'price',
            label: t('Price'),
            type: 'number',
            min: 0,
            step: 0.01,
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

    // Picking a catalog item fills description, price and tax
    const handleLinesChange = (lines: RepeaterItem[]) => {
        const updated = lines.map((line) => {
            const previous = data.items.find((p) => p.id === line.id);
            if (!previous) {
                return { ...newLine(), ...line, qty: line.qty || '1', price: line.price || '0', tax_id: line.tax_id || 'none' } as FormLine;
            }
            if (line.item_id !== previous.item_id && line.item_id && line.item_id !== 'custom') {
                const catalog = items.find((item) => item.id.toString() === line.item_id);
                if (catalog) {
                    return {
                        ...line,
                        description: catalog.description ? `${catalog.name} - ${catalog.description}` : catalog.name,
                        price: Number(catalog.unit_price).toString(),
                        tax_id: catalog.tax_id ? catalog.tax_id.toString() : 'none'
                    } as FormLine;
                }
            }
            return line as FormLine;
        });
        setData('items', updated);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (repeaterRef.current && !repeaterRef.current.validate()) {
            return;
        }
        if (invoice) {
            put(route(group + '.update', invoice.id));
        } else {
            post(route(group + '.store'));
        }
    };

    const lineErrors = Object.entries(errors).filter(([key]) => key.startsWith('items')).map(([, message]) => message as string);

    return (
        <form onSubmit={submit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{isQuote ? t('Quote Details') : t('Invoice Details')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="client_id">{t('Client')}</Label>
                            <Select value={data.client_id} onValueChange={(value) => setData('client_id', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('Select client')} />
                                </SelectTrigger>
                                <SelectContent>
                                    {clients.map((client) => (
                                        <SelectItem key={client.id} value={client.id.toString()}>
                                            {client.name}{client.company ? ` (${client.company})` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.client_id} />
                        </div>
                        <div>
                            <Label htmlFor="issue_date">{t('Issue Date')}</Label>
                            <DatePicker value={data.issue_date} onChange={(value) => setData('issue_date', value)} />
                            <InputError message={errors.issue_date} />
                        </div>
                        <div>
                            <Label htmlFor="due_date">{isQuote ? t('Valid Until') : t('Due Date')}</Label>
                            <DatePicker value={data.due_date} onChange={(value) => setData('due_date', value)} minDate={data.issue_date ? new Date(data.issue_date) : undefined} />
                            <InputError message={errors.due_date} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('Line Items')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <CardContent className="space-y-4 pt-6">
                        <div>
                            <Label htmlFor="notes">{t('Notes')}</Label>
                            <Textarea id="notes" rows={3} value={data.notes} onChange={(e) => setData('notes', e.target.value)} placeholder={t('Enter notes')} />
                            <InputError message={errors.notes} />
                        </div>
                        <div>
                            <Label htmlFor="terms">{t('Terms')}</Label>
                            <Textarea id="terms" rows={3} value={data.terms} onChange={(e) => setData('terms', e.target.value)} placeholder={t('Enter terms')} />
                            <InputError message={errors.terms} />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('Summary')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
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

                        <div className="space-y-2 text-sm pt-2 border-t">
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Subtotal')}</span><span>{formatCurrency(totals.subtotal, props)}</span></div>
                            {totals.discount > 0 && (
                                <div className="flex justify-between"><span className="text-muted-foreground">{t('Discount')}</span><span>-{formatCurrency(totals.discount, props)}</span></div>
                            )}
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Tax')}</span><span>{formatCurrency(totals.taxTotal, props)}</span></div>
                            <div className="flex justify-between font-semibold text-base pt-2 border-t"><span>{t('Total')}</span><span>{formatCurrency(totals.total, props)}</span></div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => router.visit(route(group + '.index'))}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={processing}>
                    {processing ? (invoice ? t('Updating...') : t('Creating...')) : (invoice ? t('Update') : t('Create'))}
                </Button>
            </div>
        </form>
    );
}
