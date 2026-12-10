import { Head, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import PlanForm from './form';

interface Plan {
    id: number;
    name: string;
    description: string;
    number_of_users: number;
    status: boolean;
    free_plan: boolean;
    package_price_yearly: number;
    package_price_monthly: number;
    storage_limit: number;
    max_projects: number;
    max_tasks: number;
    max_clients: number;
    max_invoices: number;

    trial: boolean;
    trial_days: number;
}

interface Props {
    plan: Plan;
}

export default function EditPlan({ plan }: Props) {
    const { t } = useTranslation();

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                { label: t('Subscription Setting'), url: route('plans.index') },
                { label: t('Edit Plan') }
            ]}
            pageTitle={t('Edit Plan')}
            pageActions={
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.visit(route('plans.index'))}
                >
                    <ArrowLeft className="h-4 w-4" />
                    {t('Back')}
                </Button>
            }
        >
            <Head title={t('Edit Plan')} />

            <PlanForm plan={plan} isEdit={true} />
        </AuthenticatedLayout>
    );
}
