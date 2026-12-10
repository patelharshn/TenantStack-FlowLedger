import { Head, router, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import InvoiceForm from './form';
import { InvoiceFormProps, routeGroup } from './types';

export default function EditInvoice() {
    const { t } = useTranslation();
    const props = usePage<InvoiceFormProps & { [key: string]: unknown }>().props;
    const group = routeGroup(props.type);
    const title = props.type === 'quote' ? t('Edit Quote') : t('Edit Invoice');

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                { label: props.type === 'quote' ? t('Quotes') : t('Invoices'), url: route(group + '.index') },
                { label: title }
            ]}
            pageTitle={title}
            pageActions={
                <Button variant="outline" size="sm" onClick={() => router.visit(route(group + '.index'))}>
                    <ArrowLeft className="h-4 w-4" />
                    {t('Back')}
                </Button>
            }
        >
            <Head title={title} />

            <InvoiceForm
                type={props.type}
                clients={props.clients}
                items={props.items}
                taxes={props.taxes}
                defaults={props.defaults}
                invoice={props.invoice}
            />
        </AuthenticatedLayout>
    );
}
