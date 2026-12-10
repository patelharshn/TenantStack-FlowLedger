import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import InputError from '@/components/ui/input-error';

interface RecordPaymentProps {
    invoiceId: number;
    balance: number;
    onSuccess: () => void;
}

export default function RecordPayment({ invoiceId, balance, onSuccess }: RecordPaymentProps) {
    const { t } = useTranslation();

    const { data, setData, post, processing, errors } = useForm({
        method: 'cash',
        amount: balance.toFixed(2),
        paid_at: new Date().toISOString().slice(0, 10),
        reference: ''
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('invoices.record-payment', invoiceId), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle>{t('Record Payment')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="method">{t('Method')}</Label>
                        <Select value={data.method} onValueChange={(value) => setData('method', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('Select method')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="cash">{t('Cash')}</SelectItem>
                                <SelectItem value="bank">{t('Bank Transfer')}</SelectItem>
                                <SelectItem value="manual">{t('Other')}</SelectItem>
                            </SelectContent>
                        </Select>
                        <InputError message={errors.method} />
                    </div>

                    <div>
                        <Label htmlFor="amount">{t('Amount')}</Label>
                        <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={balance}
                            value={data.amount}
                            onChange={(e) => setData('amount', e.target.value)}
                            required
                        />
                        <InputError message={errors.amount} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="paid_at">{t('Payment Date')}</Label>
                        <DatePicker value={data.paid_at} onChange={(value) => setData('paid_at', value)} />
                        <InputError message={errors.paid_at} />
                    </div>

                    <div>
                        <Label htmlFor="reference">{t('Reference')}</Label>
                        <Input
                            id="reference"
                            value={data.reference}
                            onChange={(e) => setData('reference', e.target.value)}
                            placeholder={t('Enter reference')}
                        />
                        <InputError message={errors.reference} />
                    </div>
                </div>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Saving...') : t('Record Payment')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
