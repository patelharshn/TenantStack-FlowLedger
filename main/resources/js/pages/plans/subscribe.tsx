import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BillingToggle } from './components/billing-toggle';
import { cn } from '@/lib/utils';
import { Landmark, CreditCard, Wallet } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { formatAdminCurrency, formatStorage } from '@/utils/helpers';

interface Plan {
    id: number;
    name: string;
    description: string;
    number_of_users: number;
    storage_limit: number;
    max_projects?: number;
    max_tasks?: number;
    max_clients?: number;
    max_invoices?: number;
    package_price_yearly: number;
    package_price_monthly: number;
}

interface Props {
    plan: Plan;
    bankTransferEnabled: string | boolean;
    bankTransferInstructions: string;
    stripeEnabled: boolean;
    paypalEnabled: boolean;
    planExpireDate?: string;
}

export default function Subscribe({ plan, bankTransferEnabled, bankTransferInstructions, stripeEnabled, paypalEnabled, planExpireDate }: Props) {
    const { t } = useTranslation();
    useFlashMessages();

    const bankTransferOn = bankTransferEnabled === 'on' || bankTransferEnabled === true;
    const [pricingPeriod, setPricingPeriod] = useState<'monthly' | 'yearly'>('monthly');
    const [paymentMethod, setPaymentMethod] = useState<string>(bankTransferOn ? 'bank_transfer' : stripeEnabled ? 'stripe' : paypalEnabled ? 'paypal' : '');
    const [receiptFile, setReceiptFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [couponError, setCouponError] = useState('');
    const [couponDiscount, setCouponDiscount] = useState<number | null>(null);
    const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

    const subtotal = Number((pricingPeriod === 'monthly' ? plan.package_price_monthly : plan.package_price_yearly) || 0);
    const total = Math.max(0, subtotal - (couponDiscount ?? 0));
    const timePeriod = pricingPeriod === 'monthly' ? 'Month' : 'Year';

    const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const applyCoupon = async () => {
        if (!couponCode.trim()) return;
        setIsApplyingCoupon(true);
        setCouponError('');
        try {
            const response = await fetch(route('plans.apply-coupon'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrfToken() },
                body: JSON.stringify({ coupon_code: couponCode, total_amount: subtotal }),
            });
            const data = await response.json();
            if (data.success) {
                setCouponDiscount(Number(data.discount_amount));
            } else {
                setCouponDiscount(null);
                setCouponError(data.message || t('Invalid coupon code'));
            }
        } catch {
            setCouponDiscount(null);
            setCouponError(t('Failed to apply coupon'));
        } finally {
            setIsApplyingCoupon(false);
        }
    };

    const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setFileError('');
        if (file) {
            const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
            let message = '';
            if (!allowed.includes(file.type)) {
                message = t('Invalid file type. Allowed formats: JPG, JPEG, PNG, PDF.');
            } else if (file.size > 2 * 1024 * 1024) {
                message = t('File size must not exceed 2 MB.');
            }
            if (message) {
                toast.error(message);
                setFileError(message);
                e.target.value = '';
                setReceiptFile(null);
                return;
            }
        }
        setReceiptFile(file);
    };

    const handleSubscribe = () => {
        if (paymentMethod === 'bank_transfer') {
            if (!receiptFile) {
                setFileError(t('Please upload payment receipt'));
                toast.error(t('Please upload payment receipt'));
                return;
            }
            setFileError('');
            setIsSubmitting(true);
            router.post(route('payment.bank-transfer.store'), {
                plan_id: plan.id,
                time_period: timePeriod,
                coupon_code: couponCode,
                payment_receipt: receiptFile,
            }, {
                forceFormData: true,
                onError: (errors) => {
                    Object.values(errors).forEach((msg) => toast.error(String(msg)));
                },
                onFinish: () => setIsSubmitting(false),
            });
            return;
        }

        const url = paymentMethod === 'stripe' ? route('payment.stripe.store') : paymentMethod === 'paypal' ? route('paypal.plan.store') : null;
        if (!url) return;

        // Gateways redirect to an external checkout page, so submit as a regular form
        setIsSubmitting(true);
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = url;
        Object.entries({ _token: csrfToken(), plan_id: plan.id, time_period: timePeriod, coupon_code: couponCode }).forEach(([key, value]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = String(value);
            form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
    };

    const hasPaymentMethod = bankTransferOn || stripeEnabled || paypalEnabled;

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                { label: t('Plans'), url: route('plans.index') },
                { label: t('Subscribe to') + ' ' + plan.name },
            ]}
            pageTitle={t('Subscribe to Plan')}
            pageActions={
                <Button variant="outline" size="sm" onClick={() => router.visit(route('plans.index'))}>
                    <ArrowLeft className="h-4 w-4" />
                    {t('Back')}
                </Button>
            }
        >
            <Head title={t('Subscribe to') + ' ' + plan.name} />

            <div className="space-y-6">
                <div className="flex items-center justify-center">
                    <BillingToggle value={pricingPeriod} onChange={(period) => { setPricingPeriod(period); setCouponDiscount(null); }} />
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    <Card>
                        <CardHeader>
                            <CardTitle>{plan.name}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            {plan.description && <p className="text-muted-foreground">{plan.description}</p>}
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">{t('Users')}</span>
                                <span className="font-medium">{plan.number_of_users === -1 ? t('Unlimited') : plan.number_of_users}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">{t('Storage')}</span>
                                <span className="font-medium">{plan.storage_limit ? formatStorage(plan.storage_limit) : t('Unlimited')}</span>
                            </div>
                            {plan.max_projects !== undefined && plan.max_projects !== null && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">{t('Projects')}</span>
                                    <span className="font-medium">{plan.max_projects === -1 ? t('Unlimited') : plan.max_projects}</span>
                                </div>
                            )}
                            {plan.max_tasks !== undefined && plan.max_tasks !== null && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">{t('Tasks')}</span>
                                    <span className="font-medium">{plan.max_tasks === -1 ? t('Unlimited') : plan.max_tasks}</span>
                                </div>
                            )}
                            {plan.max_clients !== undefined && plan.max_clients !== null && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">{t('Clients')}</span>
                                    <span className="font-medium">{plan.max_clients === -1 ? t('Unlimited') : plan.max_clients}</span>
                                </div>
                            )}
                            {plan.max_invoices !== undefined && plan.max_invoices !== null && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">{t('Invoices')}</span>
                                    <span className="font-medium">{plan.max_invoices === -1 ? t('Unlimited') : plan.max_invoices}</span>
                                </div>
                            )}
                            {planExpireDate && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">{t('Current plan expires on')}</span>
                                    <span className="font-medium">{planExpireDate}</span>
                                </div>
                            )}
                            <div className="flex justify-between border-t pt-3">
                                <span className="text-muted-foreground">{t('Subtotal')}</span>
                                <span className="font-medium">{formatAdminCurrency(subtotal)}</span>
                            </div>
                            {couponDiscount !== null && (
                                <div className="flex justify-between text-green-600">
                                    <span>{t('Discount')}</span>
                                    <span>-{formatAdminCurrency(couponDiscount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-base font-semibold">
                                <span>{t('Total')}</span>
                                <span>{formatAdminCurrency(total)}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Payment')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="coupon_code">{t('Coupon Code')}</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="coupon_code"
                                        value={couponCode}
                                        onChange={(e) => { setCouponCode(e.target.value); setCouponDiscount(null); }}
                                        placeholder={t('Enter coupon code')}
                                    />
                                    <Button type="button" variant="outline" onClick={applyCoupon} disabled={isApplyingCoupon || !couponCode.trim()}>
                                        {t('Apply')}
                                    </Button>
                                </div>
                                {couponError && <p className="text-sm text-red-600">{couponError}</p>}
                            </div>

                            {hasPaymentMethod ? (
                                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-2">
                                    {bankTransferOn && (
                                        <Label
                                            htmlFor="bank_transfer"
                                            className={cn('flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors', paymentMethod === 'bank_transfer' ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'hover:bg-muted/50')}
                                        >
                                            <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                                            <Landmark className="h-5 w-5 text-muted-foreground" />
                                            <span className="font-medium">{t('Bank Transfer')}</span>
                                        </Label>
                                    )}
                                    {stripeEnabled && (
                                        <Label
                                            htmlFor="stripe"
                                            className={cn('flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors', paymentMethod === 'stripe' ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'hover:bg-muted/50')}
                                        >
                                            <RadioGroupItem value="stripe" id="stripe" />
                                            <CreditCard className="h-5 w-5 text-muted-foreground" />
                                            <span className="font-medium">{t('Stripe')}</span>
                                        </Label>
                                    )}
                                    {paypalEnabled && (
                                        <Label
                                            htmlFor="paypal"
                                            className={cn('flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors', paymentMethod === 'paypal' ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'hover:bg-muted/50')}
                                        >
                                            <RadioGroupItem value="paypal" id="paypal" />
                                            <Wallet className="h-5 w-5 text-muted-foreground" />
                                            <span className="font-medium">{t('PayPal')}</span>
                                        </Label>
                                    )}
                                </RadioGroup>
                            ) : (
                                <p className="text-sm text-muted-foreground">{t('No payment method is available.')}</p>
                            )}

                            {paymentMethod === 'bank_transfer' && (
                                <div className="space-y-3">
                                    {bankTransferInstructions && (
                                        <div
                                            className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-sm text-blue-800 dark:text-blue-200"
                                            dangerouslySetInnerHTML={{ __html: bankTransferInstructions.replace(/\n/g, '<br/>') }}
                                        />
                                    )}
                                    <div className="space-y-2">
                                        <Label htmlFor="payment_receipt">{t('Payment Receipt')}</Label>
                                        <Input
                                            id="payment_receipt"
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.pdf"
                                            onChange={handleReceiptChange}
                                        />
                                        {fileError && <p className="text-sm text-red-600">{fileError}</p>}
                                    </div>
                                </div>
                            )}

                            <Button size="lg" className="w-full" onClick={handleSubscribe} disabled={!paymentMethod || isSubmitting}>
                                {isSubmitting ? t('Processing...') : t('Subscribe')}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
