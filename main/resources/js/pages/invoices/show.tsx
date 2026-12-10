import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { ArrowLeft, Edit, Send, Download, Copy, CreditCard, Ban, CheckCircle, XCircle, FileCheck } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/helpers';
import RecordPayment from './record-payment';
import { Invoice, DocumentType, statusClass, routeGroup } from './types';

interface ShowProps {
    invoice: Invoice;
    type: DocumentType;
    paymentLink: string;
    pdfAvailable: boolean;
    convertedTo?: { id: number; number: string } | null;
    auth: { user: { permissions: string[] } };
    [key: string]: unknown;
}

export default function Show() {
    const { t } = useTranslation();
    const { invoice, type, paymentLink, pdfAvailable, convertedTo, auth, ...pageProps } = usePage<ShowProps>().props;
    const group = routeGroup(type);
    const isQuote = type === 'quote';
    const can = (permission: string) => auth.user?.permissions?.includes(permission);
    const convertedFrom = (invoice as any).converted_from as { id: number; number: string } | null;

    const [paymentOpen, setPaymentOpen] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);

    useFlashMessages();

    const balance = Number(invoice.total) - Number(invoice.paid_total);
    const canPay = !isQuote && ['sent', 'partial', 'overdue'].includes(invoice.status) && balance > 0;
    const canSend = !['paid', 'cancelled', 'accepted', 'declined', 'expired'].includes(invoice.status);
    const canCancel = !isQuote && ['draft', 'sent', 'partial', 'overdue'].includes(invoice.status) && Number(invoice.paid_total) === 0;
    const canConvert = isQuote && invoice.status === 'accepted' && !convertedTo;

    const post = (action: string) => router.post(route(group + '.' + action, invoice.id), {}, { preserveScroll: true });

    const copyLink = () => {
        navigator.clipboard.writeText(paymentLink).then(() => toast.success(t('Share link copied to clipboard')));
    };

    const title = (isQuote ? t('Quote') : t('Invoice')) + ' ' + invoice.number;

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                { label: isQuote ? t('Quotes') : t('Invoices'), url: route(group + '.index') },
                { label: invoice.number }
            ]}
            pageTitle={title}
            pageActions={
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => router.visit(route(group + '.index'))}>
                        <ArrowLeft className="h-4 w-4" />
                        {t('Back')}
                    </Button>
                    {can('edit-' + group) && invoice.status === 'draft' && (
                        <Button variant="outline" size="sm" onClick={() => router.visit(route(group + '.edit', invoice.id))}>
                            <Edit className="h-4 w-4" />
                            {t('Edit')}
                        </Button>
                    )}
                </div>
            }
        >
            <Head title={title} />

            <div className="space-y-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm capitalize ${statusClass(invoice.status)}`}>
                                {t(invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1))}
                            </span>
                            <div className="flex-1" />
                            {can('send-' + group) && canSend && (
                                <Button size="sm" onClick={() => post('send')}>
                                    <Send className="h-4 w-4" />
                                    {invoice.status === 'draft' ? t('Send') : t('Resend')}
                                </Button>
                            )}
                            {can('send-' + group) && invoice.status === 'draft' && (
                                <Button variant="outline" size="sm" onClick={() => post('mark-sent')}>
                                    <CheckCircle className="h-4 w-4" />
                                    {t('Mark as Sent')}
                                </Button>
                            )}
                            {can('record-payments') && canPay && (
                                <Button size="sm" onClick={() => setPaymentOpen(true)}>
                                    <CreditCard className="h-4 w-4" />
                                    {t('Record Payment')}
                                </Button>
                            )}
                            {isQuote && can('edit-quotes') && invoice.status === 'sent' && (
                                <>
                                    <Button variant="outline" size="sm" onClick={() => router.patch(route('quotes.status', invoice.id), { status: 'accepted' }, { preserveScroll: true })}>
                                        <CheckCircle className="h-4 w-4" />
                                        {t('Mark Accepted')}
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => router.patch(route('quotes.status', invoice.id), { status: 'declined' }, { preserveScroll: true })}>
                                        <XCircle className="h-4 w-4" />
                                        {t('Mark Declined')}
                                    </Button>
                                </>
                            )}
                            {canConvert && can('convert-quotes') && can('create-invoices') && (
                                <Button size="sm" onClick={() => post('convert')}>
                                    <FileCheck className="h-4 w-4" />
                                    {t('Convert to Invoice')}
                                </Button>
                            )}
                            {can('download-' + group) && (
                                <Button variant="outline" size="sm" onClick={() => window.open(route(group + '.download', invoice.id), '_blank')} title={pdfAvailable ? t('Download PDF') : t('Open printable version')}>
                                    <Download className="h-4 w-4" />
                                    {pdfAvailable ? t('PDF') : t('Print')}
                                </Button>
                            )}
                            {can('create-' + group) && (
                                <Button variant="outline" size="sm" onClick={() => post('duplicate')}>
                                    <Copy className="h-4 w-4" />
                                    {t('Duplicate')}
                                </Button>
                            )}
                            {can('edit-' + group) && canCancel && (
                                <Button variant="outline" size="sm" onClick={() => setCancelOpen(true)} className="text-destructive">
                                    <Ban className="h-4 w-4" />
                                    {t('Cancel')}
                                </Button>
                            )}
                        </div>

                        {invoice.status !== 'draft' && (
                            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                                <span className="text-muted-foreground">{t('Share link')}:</span>
                                <a href={paymentLink} target="_blank" rel="noreferrer" className="text-primary hover:underline break-all">{paymentLink}</a>
                                <Button variant="ghost" size="sm" onClick={copyLink} className="h-7 w-7 p-0">
                                    <Copy className="h-3 w-3" />
                                </Button>
                            </div>
                        )}

                        {convertedTo && (
                            <p className="mt-3 text-sm text-muted-foreground">
                                {t('Converted to invoice')}: <a className="text-primary hover:underline" href={route('invoices.show', convertedTo.id)}>{convertedTo.number}</a>
                            </p>
                        )}
                        {convertedFrom && (
                            <p className="mt-3 text-sm text-muted-foreground">
                                {t('Converted from quote')}: <a className="text-primary hover:underline" href={route('quotes.show', convertedFrom.id)}>{convertedFrom.number}</a>
                            </p>
                        )}
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader><CardTitle>{t('Client')}</CardTitle></CardHeader>
                        <CardContent className="space-y-1 text-sm">
                            <div className="font-medium">{invoice.client?.name}</div>
                            {invoice.client?.company && <div>{invoice.client.company}</div>}
                            {invoice.client?.email && <div className="text-muted-foreground">{invoice.client.email}</div>}
                            {invoice.client?.phone && <div className="text-muted-foreground">{invoice.client.phone}</div>}
                            {invoice.client?.address && <div className="text-muted-foreground whitespace-pre-line">{invoice.client.address}</div>}
                            {invoice.client?.tax_no && <div className="text-muted-foreground">{t('Tax No')}: {invoice.client.tax_no}</div>}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>{t('Details')}</CardTitle></CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Number')}</span><span>{invoice.number}</span></div>
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Issue Date')}</span><span>{formatDate(invoice.issue_date, pageProps)}</span></div>
                            {invoice.due_date && (
                                <div className="flex justify-between"><span className="text-muted-foreground">{isQuote ? t('Valid Until') : t('Due Date')}</span><span>{formatDate(invoice.due_date, pageProps)}</span></div>
                            )}
                            {invoice.sent_at && (
                                <div className="flex justify-between"><span className="text-muted-foreground">{t('Sent')}</span><span>{formatDate(invoice.sent_at, pageProps)}</span></div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader><CardTitle>{t('Line Items')}</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b text-start">
                                        <th className="py-2 pe-2 text-start font-medium">{t('Description')}</th>
                                        <th className="py-2 px-2 text-end font-medium">{t('Qty')}</th>
                                        <th className="py-2 px-2 text-end font-medium">{t('Price')}</th>
                                        <th className="py-2 px-2 text-end font-medium">{t('Tax')}</th>
                                        <th className="py-2 ps-2 text-end font-medium">{t('Total')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(invoice.items || []).map((line) => (
                                        <tr key={line.id} className="border-b last:border-0">
                                            <td className="py-2 pe-2">{line.description}</td>
                                            <td className="py-2 px-2 text-end">{Number(line.qty)}</td>
                                            <td className="py-2 px-2 text-end">{formatCurrency(line.price, pageProps)}</td>
                                            <td className="py-2 px-2 text-end">{Number(line.tax_rate)}%</td>
                                            <td className="py-2 ps-2 text-end">{formatCurrency(line.line_total || 0, pageProps)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="ms-auto w-full max-w-xs space-y-2 text-sm">
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Subtotal')}</span><span>{formatCurrency(invoice.subtotal, pageProps)}</span></div>
                            {Number(invoice.discount) > 0 && (
                                <div className="flex justify-between"><span className="text-muted-foreground">{t('Discount')}</span><span>-{formatCurrency(invoice.discount, pageProps)}</span></div>
                            )}
                            <div className="flex justify-between"><span className="text-muted-foreground">{t('Tax')}</span><span>{formatCurrency(invoice.tax_total, pageProps)}</span></div>
                            <div className="flex justify-between font-semibold text-base pt-2 border-t"><span>{t('Total')}</span><span>{formatCurrency(invoice.total, pageProps)}</span></div>
                            {!isQuote && (
                                <>
                                    <div className="flex justify-between"><span className="text-muted-foreground">{t('Paid')}</span><span>{formatCurrency(invoice.paid_total, pageProps)}</span></div>
                                    <div className="flex justify-between font-medium"><span>{t('Balance Due')}</span><span>{formatCurrency(balance, pageProps)}</span></div>
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {!isQuote && (
                    <Card>
                        <CardHeader><CardTitle>{t('Payments')}</CardTitle></CardHeader>
                        <CardContent>
                            {(invoice.payments || []).length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="py-2 pe-2 text-start font-medium">{t('Date')}</th>
                                                <th className="py-2 px-2 text-start font-medium">{t('Method')}</th>
                                                <th className="py-2 px-2 text-start font-medium">{t('Reference')}</th>
                                                <th className="py-2 ps-2 text-end font-medium">{t('Amount')}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(invoice.payments || []).map((payment) => (
                                                <tr key={payment.id} className="border-b last:border-0">
                                                    <td className="py-2 pe-2">{payment.paid_at ? formatDate(payment.paid_at, pageProps) : '-'}</td>
                                                    <td className="py-2 px-2 capitalize">{payment.method}</td>
                                                    <td className="py-2 px-2">{payment.reference || payment.transaction_id || '-'}</td>
                                                    <td className="py-2 ps-2 text-end">{formatCurrency(payment.amount, pageProps)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">{t('No payments recorded yet.')}</p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {(invoice.notes || invoice.terms) && (
                    <Card>
                        <CardContent className="pt-6 space-y-4 text-sm">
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
                        </CardContent>
                    </Card>
                )}
            </div>

            <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
                {paymentOpen && (
                    <RecordPayment invoiceId={invoice.id} balance={balance} onSuccess={() => setPaymentOpen(false)} />
                )}
            </Dialog>

            <ConfirmationDialog
                open={cancelOpen}
                onOpenChange={setCancelOpen}
                title={t('Cancel Invoice')}
                message={t('Are you sure you want to cancel this invoice?')}
                confirmText={t('Cancel Invoice')}
                onConfirm={() => {
                    post('cancel');
                    setCancelOpen(false);
                }}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
