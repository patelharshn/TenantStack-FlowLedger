import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { BrandProvider } from '@/contexts/brand-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, CheckCircle, XCircle, Printer } from 'lucide-react';
import { statusClass } from '../invoices/types';

interface PublicLine {
    description: string;
    qty: number;
    price: string;
    tax_rate: number;
    line_total: string;
}

interface PublicInvoice {
    number: string;
    type: 'invoice' | 'quote';
    status: string;
    issue_date: string;
    due_date?: string | null;
    notes?: string;
    terms?: string;
    subtotal: string;
    discount?: string | null;
    tax_total: string;
    total: string;
    paid_total: string;
    balance: string;
    balance_raw: number;
    items: PublicLine[];
}

interface PayShowProps {
    invoice: PublicInvoice;
    company: { name: string; address?: string };
    client: { name: string; company?: string };
    methods: string[];
    readonly: boolean;
    token: string;
    canRespond: boolean;
    [key: string]: unknown;
}

function PayContent() {
    const { t } = useTranslation();
    const { invoice, company, client, methods, readonly, token, canRespond } = usePage<PayShowProps>().props;
    const isQuote = invoice.type === 'quote';
    const [amount, setAmount] = useState(Number(invoice.balance_raw).toFixed(2));
    const [processing, setProcessing] = useState(false);

    useFlashMessages();

    const pay = (gateway: 'stripe' | 'paypal') => {
        setProcessing(true);
        router.post(route('pay.' + gateway, token), { amount }, {
            onFinish: () => setProcessing(false)
        });
    };

    const respond = (action: 'accept' | 'decline') => {
        router.post(route('invoice.public.' + action, token), {}, { preserveScroll: true });
    };

    return (
        <div className="min-h-screen bg-background py-8 px-4">
            <div className="mx-auto max-w-3xl space-y-6">
                <Card>
                    <CardHeader>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <CardTitle className="text-2xl">{isQuote ? t('Quote') : t('Invoice')} {invoice.number}</CardTitle>
                                <span className={`mt-2 inline-block px-3 py-1 rounded-full text-sm capitalize ${statusClass(invoice.status)}`}>
                                    {t(invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1))}
                                </span>
                            </div>
                            <div className="text-end text-sm">
                                <div className="font-semibold text-base">{company.name}</div>
                                {company.address && <div className="text-muted-foreground whitespace-pre-line">{company.address}</div>}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div>
                                <div className="text-muted-foreground">{t('Bill To')}</div>
                                <div className="font-medium">{client.name}</div>
                                {client.company && <div>{client.company}</div>}
                            </div>
                            <div className="sm:text-end">
                                <div><span className="text-muted-foreground">{t('Issue Date')}:</span> {invoice.issue_date}</div>
                                {invoice.due_date && (
                                    <div><span className="text-muted-foreground">{isQuote ? t('Valid Until') : t('Due Date')}:</span> {invoice.due_date}</div>
                                )}
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-2 pe-2 text-start font-medium">{t('Description')}</th>
                                        <th className="py-2 px-2 text-end font-medium">{t('Qty')}</th>
                                        <th className="py-2 px-2 text-end font-medium">{t('Price')}</th>
                                        <th className="py-2 px-2 text-end font-medium">{t('Tax')}</th>
                                        <th className="py-2 ps-2 text-end font-medium">{t('Total')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoice.items.map((line, index) => (
                                        <tr key={index} className="border-b last:border-0">
                                            <td className="py-2 pe-2">{line.description}</td>
                                            <td className="py-2 px-2 text-end">{line.qty}</td>
                                            <td className="py-2 px-2 text-end">{line.price}</td>
                                            <td className="py-2 px-2 text-end">{line.tax_rate}%</td>
                                            <td className="py-2 ps-2 text-end">{line.line_total}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="ms-auto w-full max-w-xs space-y-2 text-sm">
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Subtotal')}</span><span>{invoice.subtotal}</span></div>
                            {invoice.discount && (
                                <div className="flex justify-between"><span className="text-muted-foreground">{t('Discount')}</span><span>-{invoice.discount}</span></div>
                            )}
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Tax')}</span><span>{invoice.tax_total}</span></div>
                            <div className="flex justify-between font-semibold text-base pt-2 border-t"><span>{t('Total')}</span><span>{invoice.total}</span></div>
                            {!isQuote && (
                                <>
                                    <div className="flex justify-between"><span className="text-muted-foreground">{t('Paid')}</span><span>{invoice.paid_total}</span></div>
                                    <div className="flex justify-between font-medium"><span>{t('Balance Due')}</span><span>{invoice.balance}</span></div>
                                </>
                            )}
                        </div>

                        {(invoice.notes || invoice.terms) && (
                            <div className="space-y-3 text-sm">
                                {invoice.notes && (
                                    <div>
                                        <div className="font-medium mb-1">{t('Notes')}</div>
                                        <p className="whitespace-pre-line text-muted-foreground">{invoice.notes}</p>
                                    </div>
                                )}
                                {invoice.terms && (
                                    <div>
                                        <div className="font-medium mb-1">{t('Terms')}</div>
                                        <p className="whitespace-pre-line text-muted-foreground">{invoice.terms}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {canRespond && (
                    <Card>
                        <CardContent className="pt-6 flex flex-wrap gap-2 justify-end">
                            <Button variant="outline" onClick={() => respond('decline')}>
                                <XCircle className="h-4 w-4" />
                                {t('Decline')}
                            </Button>
                            <Button onClick={() => respond('accept')}>
                                <CheckCircle className="h-4 w-4" />
                                {t('Accept Quote')}
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {!readonly && methods.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Pay Online')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="max-w-xs">
                                <Label htmlFor="amount">{t('Amount to pay')}</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    max={invoice.balance_raw}
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground mt-1">{t('You can pay a part of the balance now.')}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {methods.includes('stripe') && (
                                    <Button disabled={processing} onClick={() => pay('stripe')}>
                                        <CreditCard className="h-4 w-4" />
                                        {t('Pay with Card')}
                                    </Button>
                                )}
                                {methods.includes('paypal') && (
                                    <Button variant="outline" disabled={processing} onClick={() => pay('paypal')}>
                                        <CreditCard className="h-4 w-4" />
                                        {t('Pay with PayPal')}
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="flex justify-center">
                    <Button variant="ghost" size="sm" onClick={() => window.print()}>
                        <Printer className="h-4 w-4" />
                        {t('Print')}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function Show() {
    const { t } = useTranslation();
    const { invoice } = usePage<PayShowProps>().props;

    return (
        <BrandProvider>
            <Head title={`${invoice.type === 'quote' ? t('Quote') : t('Invoice')} ${invoice.number}`} />
            <PayContent />
        </BrandProvider>
    );
}
