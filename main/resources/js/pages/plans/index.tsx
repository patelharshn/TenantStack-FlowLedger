import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { PlanCard } from './components/plan-card';
import { BillingToggle } from './components/billing-toggle';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Clock, Layers, CheckCircle2, Users, CalendarCheck } from 'lucide-react';
import { formatDate, formatAdminCurrency, formatStorage } from '@/utils/helpers';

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
    orders_count?: number;
    creator?: {
        name: string;
    };
}

interface Props {
    plans: Plan[];
    canCreate: boolean;
    canSubscribe?: boolean;
    bankTransferEnabled: string;
    bankTransferInstructions: string;
    userTrialInfo?: {
        is_trial_done: number;
    };
}

export default function PlansIndex({ plans, canCreate, canSubscribe = true }: Props) {
    const { t } = useTranslation();
    const { auth } = usePage().props as any;
    const isCompanyUser = !auth.user?.roles?.includes('superadmin');

    useFlashMessages();
    const [deletingPlan, setDeletingPlan] = useState<Plan | null>(null);
    const [pricingPeriod, setPricingPeriod] = useState<'monthly' | 'yearly'>('monthly');

    const handleDelete = (plan: Plan) => {
        setDeletingPlan(plan);
    };

    const confirmDelete = () => {
        if (deletingPlan) {
            router.delete(route('plans.destroy', deletingPlan.id));
            setDeletingPlan(null);
        }
    };

    // Superadmin sees every plan, company users see only enabled plans
    const activePlans = plans.filter(plan => (isCompanyUser ? plan.status : true));

    // Find the plan with the highest order count for "Most Popular" badge
    const mostPopularPlanId = activePlans.length > 0
        ? activePlans.reduce((prev, current) =>
            (current.orders_count || 0) > (prev.orders_count || 0) ? current : prev
          ).id
        : null;

    const routeExists = (name: string) => {
        try {
            return (route() as any).has(name);
        } catch {
            return false;
        }
    };

    const handleStartTrial = (plan: Plan) => {
        router.post(route('plans.start-trial', plan.id), {}, {
            preserveState: true,
            onSuccess: () => router.reload()
        });
    };

    const handleAssignFreePlan = (plan: Plan) => {
        router.post(route('plans.assign-free', plan.id), {
            duration: pricingPeriod === 'monthly' ? 'Month' : 'Year'
        }, {
            preserveState: true
        });
    };

    const canStartTrial = (plan: Plan) => {
        return isCompanyUser &&
               routeExists('plans.start-trial') &&
               plan.trial &&
               plan.trial_days > 0 &&
               auth.user?.is_trial_done === 0;
    };

    const isCurrentlySubscribed = (plan: Plan) => {
        if (!isCompanyUser || !auth.user?.active_plan) return false;
        const isTrialActive = auth.user?.is_trial_done === 2;
        return auth.user.active_plan === plan.id &&
               auth.user.plan_expire_date &&
               new Date(auth.user.plan_expire_date) > new Date() &&
               !isTrialActive;
    };

    const subscribeButton = (plan: Plan) => {
        if (!routeExists('plans.subscribe')) return null;
        return (
            <Button
                className="w-full"
                size="sm"
                onClick={() => plan.free_plan && routeExists('plans.assign-free')
                    ? handleAssignFreePlan(plan)
                    : router.visit(route('plans.subscribe', plan.id))}
            >
                {t('Subscribe to Plan')}
            </Button>
        );
    };

    // Yearly saving vs 12 x monthly, taken from the best discounted paid plan
    const savePercent = Math.max(
        0,
        ...activePlans
            .filter(p => !p.free_plan && p.package_price_monthly > 0 && p.package_price_yearly > 0)
            .map(p => Math.round((1 - p.package_price_yearly / (p.package_price_monthly * 12)) * 100))
    );

    const stats = [
        { icon: Layers, label: t('Total Plans'), value: plans.length },
        { icon: CheckCircle2, label: t('Active Plans'), value: plans.filter(p => p.status).length },
        { icon: Users, label: t('Subscribers'), value: plans.reduce((sum, p) => sum + (p.orders_count || 0), 0) },
    ];

    const companyFooter = (plan: Plan) => {
        if (!isCompanyUser || !canSubscribe) return null;
        const trialRunning = auth.user?.is_trial_done === 2 && auth.user.active_plan === plan.id && auth.user.plan_expire_date && new Date(auth.user.plan_expire_date) > new Date();
        if (trialRunning) {
            return (
                <>
                    <div className="flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-2.5 text-xs font-medium text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
                        <CalendarCheck className="h-4 w-4" />
                        {t('Trial Expire On')} {formatDate(auth.user.plan_expire_date)}
                    </div>
                    {routeExists('plans.subscribe') && (
                        <Button className="w-full" onClick={() => router.visit(route('plans.subscribe', plan.id))}>
                            {t('Subscribe to Plan')}
                        </Button>
                    )}
                </>
            );
        }
        if (isCurrentlySubscribed(plan)) {
            return (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <CalendarCheck className="h-4 w-4" />
                    {t('Expires on')} {formatDate(auth.user.plan_expire_date)}
                </div>
            );
        }
        return (
            <>
                {subscribeButton(plan)}
                {canStartTrial(plan) && (
                    <Button className="w-full" variant="outline" onClick={() => handleStartTrial(plan)}>
                        <Clock />
                        {t('Start Trial')} ({plan.trial_days}d)
                    </Button>
                )}
            </>
        );
    };

    const adminFooter = (plan: Plan) =>
        isCompanyUser ? null : (
            <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" asChild>
                    <Link href={route('plans.edit', plan.id)}>
                        <Edit />
                        {t('Edit')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleDelete(plan)}
                >
                    <Trash2 />
                    {t('Delete')}
                </Button>
            </div>
        );

    return (
        <AuthenticatedLayout
            breadcrumbs={[{ label: t('Subscription Setting') }]}
            pageTitle={t('Subscription Setting')}
            pageActions={
                canCreate ? (
                    <Button size="sm" asChild>
                        <Link href={route('plans.create')}>
                            <Plus />
                            {t('Create Plan')}
                        </Link>
                    </Button>
                ) : undefined
            }
        >
            <Head title={t('Subscription Setting')} />
            <div className="space-y-8">
                {!isCompanyUser && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {stats.map((stat) => (
                            <div key={stat.label} className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <stat.icon className="h-5 w-5" />
                                </span>
                                <div>
                                    <p className="text-2xl font-bold leading-none">{stat.value}</p>
                                    <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mx-auto max-w-2xl space-y-4 text-center">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        {isCompanyUser ? t('Choose the plan that fits your team') : t('Manage your pricing plans')}
                    </h2>
                    <p className="text-muted-foreground">
                        {isCompanyUser
                            ? t('Upgrade, downgrade or start a free trial at any time.')
                            : t('Create, edit and disable the plans your customers can subscribe to.')}
                    </p>
                    <BillingToggle value={pricingPeriod} onChange={setPricingPeriod} savePercent={savePercent} />
                </div>

                {activePlans.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {activePlans.map((plan) => (
                            <PlanCard
                                key={plan.id}
                                plan={plan}
                                period={pricingPeriod}
                                popular={plan.id === mostPopularPlanId && activePlans.length > 1 && (plan.orders_count || 0) > 0 && !isCurrentlySubscribed(plan)}
                                current={isCurrentlySubscribed(plan)}
                                showStatus={!isCompanyUser}
                                footer={isCompanyUser ? companyFooter(plan) : adminFooter(plan)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="mx-auto max-w-md rounded-2xl border border-dashed bg-card py-14 text-center">
                        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                            <Layers className="h-7 w-7" />
                        </span>
                        <h3 className="mb-1 text-lg font-semibold">{t('No active plans found')}</h3>
                        <p className="mb-5 px-6 text-sm text-muted-foreground">
                            {isCompanyUser ? t('No plans are available right now. Please check back soon.') : t('Create your first plan to get started')}
                        </p>
                        {canCreate && (
                            <Button asChild>
                                <Link href={route('plans.create')}>
                                    <Plus />
                                    {t('Create Plan')}
                                </Link>
                            </Button>
                        )}
                    </div>
                )}
            </div>

            <ConfirmationDialog
                open={!!deletingPlan}
                onOpenChange={(open) => !open && setDeletingPlan(null)}
                title={t('Delete Plan')}
                message={`${t('Are you sure you want to delete')} "${deletingPlan?.name}"? ${t('This action cannot be undone.')}`}
                confirmText={t('Delete')}
                variant="destructive"
                onConfirm={confirmDelete}
            />
        </AuthenticatedLayout>
    );
}
