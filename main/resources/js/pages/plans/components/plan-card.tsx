import * as React from 'react';
import { Check, Clock, HardDrive, Users, Sparkles, FolderKanban, ListChecks, Contact, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { formatAdminCurrency, formatStorage } from '@/utils/helpers';

export interface PlanCardData {
    id?: number;
    name: string;
    description?: string;
    number_of_users: number;
    status: boolean;
    free_plan: boolean;
    package_price_yearly: number;
    package_price_monthly: number;
    storage_limit: number;
    max_projects?: number;
    max_tasks?: number;
    max_clients?: number;
    max_invoices?: number;
    trial: boolean;
    trial_days: number;
    orders_count?: number;
}

interface PlanCardProps {
    plan: PlanCardData;
    period: 'monthly' | 'yearly';
    popular?: boolean;
    /** Highlights the plan the company is currently on. */
    current?: boolean;
    /** Shows a "Disabled" badge (super admin view). */
    showStatus?: boolean;
    /** Buttons / status notes rendered at the bottom of the card. */
    footer?: React.ReactNode;
    /** Controls rendered in the top corner (e.g. edit / delete). */
    corner?: React.ReactNode;
    className?: string;
}

/** Shared pricing card used by the plans list, subscription flow and the live form preview. */
export function PlanCard({ plan, period, popular, current, showStatus, footer, corner, className }: PlanCardProps) {
    const { t } = useTranslation();
    const price = period === 'monthly' ? plan.package_price_monthly : plan.package_price_yearly;

    const features = [
        {
            icon: Users,
            text: plan.number_of_users === -1 ? t('Unlimited users') : `${plan.number_of_users} ${t('users')}`,
        },
        { icon: HardDrive, text: `${formatStorage(plan.storage_limit)} ${t('storage')}` },
        ...([
            { icon: FolderKanban, value: plan.max_projects, one: t('projects'), all: t('Unlimited projects') },
            { icon: ListChecks, value: plan.max_tasks, one: t('tasks'), all: t('Unlimited tasks') },
            { icon: Contact, value: plan.max_clients, one: t('clients'), all: t('Unlimited clients') },
            { icon: FileText, value: plan.max_invoices, one: t('invoices'), all: t('Unlimited invoices') },
        ].filter((limit) => limit.value !== undefined && limit.value !== null).map((limit) => ({
            icon: limit.icon,
            text: limit.value === -1 ? limit.all : `${limit.value} ${limit.one}`,
        }))),
        ...(plan.trial && plan.trial_days > 0
            ? [{ icon: Clock, text: `${plan.trial_days} ${t('days free trial')}` }]
            : []),
    ];

    return (
        <div
            className={cn(
                'relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg',
                popular && 'border-primary ring-2 ring-primary/20',
                current && 'border-emerald-500 ring-2 ring-emerald-500/20',
                className
            )}
        >
            {(popular || current) && (
                <div
                    className={cn(
                        'flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-white',
                        current ? 'bg-emerald-500' : 'bg-primary text-primary-foreground'
                    )}
                >
                    <Sparkles className="h-3.5 w-3.5" />
                    {current ? t('Current Plan') : t('Most Popular')}
                </div>
            )}

            <div className="flex flex-1 flex-col gap-5 p-6">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold tracking-tight">{plan.name || t('Plan Name')}</h3>
                        {plan.description && (
                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{plan.description}</p>
                        )}
                        {showStatus && !plan.status && (
                            <Badge variant="secondary" className="mt-2">
                                {t('Disabled')}
                            </Badge>
                        )}
                    </div>
                    {corner}
                </div>

                <div>
                    {plan.free_plan ? (
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-black tracking-tight text-primary">{t('Free')}</span>
                            <span className="text-sm font-medium text-muted-foreground">{t('Forever')}</span>
                        </div>
                    ) : (
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-4xl font-black tracking-tight">
                                {formatAdminCurrency(price).replace('.00', '')}
                            </span>
                            <span className="text-sm font-medium text-muted-foreground">
                                /{period === 'monthly' ? t('mo') : t('yr')}
                            </span>
                        </div>
                    )}
                </div>

                <ul className="space-y-3 border-t pt-5">
                    {features.map((f) => (
                        <li key={f.text} className="flex items-center gap-3 text-sm">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <Check className="h-3.5 w-3.5" />
                            </span>
                            <span className="font-medium text-foreground/90">{f.text}</span>
                        </li>
                    ))}
                </ul>

                {footer && <div className="mt-auto space-y-2 pt-2">{footer}</div>}
            </div>
        </div>
    );
}
