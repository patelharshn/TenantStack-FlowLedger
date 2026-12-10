import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Users, UserCheck, CreditCard, HardDrive, ArrowUpRight, CalendarClock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { formatDate, formatStorage } from '@/utils/helpers';

interface Props {
    stats: {
        total_users: number;
        active_users: number;
        user_limit: number;
        storage_used: number;
        storage_limit: number;
    };
    currentPlan: {
        id: number;
        name: string;
        free_plan: boolean;
        expire_date: string | null;
        is_trial: boolean;
    } | null;
    recentUsers: { id: number; name: string; email: string; is_enable_login: boolean }[];
    resourceUsage?: { key: string; label: string; used: number; limit: number }[];
}

const panel = 'min-w-0 rounded-2xl border border-border/60 bg-card p-4 shadow-sm sm:p-5';

function UsageBar({ percent }: { percent: number }) {
    const value = Math.min(100, Math.max(0, percent));
    return (
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
                className={cn('h-full rounded-full transition-all', value >= 90 ? 'bg-destructive' : 'bg-primary')}
                style={{ width: `${value}%` }}
            />
        </div>
    );
}

export default function Dashboard({ stats, currentPlan, recentUsers = [], resourceUsage = [] }: Props) {
    const { t } = useTranslation();

    const unlimitedUsers = stats.user_limit === -1;
    const userPercent = unlimitedUsers || !stats.user_limit ? 0 : (stats.total_users / stats.user_limit) * 100;
    const unlimitedStorage = !stats.storage_limit;
    const storagePercent = unlimitedStorage ? 0 : (stats.storage_used / stats.storage_limit) * 100;

    return (
        <AuthenticatedLayout header={t('Dashboard')}>
            <Head title={t('Dashboard')} />

            <div className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Link href={route('users.index')} className={cn(panel, 'flex items-center gap-4 transition-shadow hover:shadow-md')}>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                            <Users className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">{t('Total Users')}</p>
                            <p className="text-2xl font-semibold">{stats.total_users}</p>
                        </div>
                    </Link>

                    <div className={cn(panel, 'flex items-center gap-4')}>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                            <UserCheck className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">{t('Active Users')}</p>
                            <p className="text-2xl font-semibold">{stats.active_users}</p>
                        </div>
                    </div>

                    <Link href={route('plans.index')} className={cn(panel, 'flex items-center gap-4 transition-shadow hover:shadow-md')}>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <CreditCard className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">{t('Current Plan')}</p>
                            <p className="truncate text-2xl font-semibold">{currentPlan?.name ?? t('No plan')}</p>
                        </div>
                    </Link>

                    <div className={cn(panel, 'flex items-center gap-4')}>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
                            <HardDrive className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">{t('Storage Used')}</p>
                            <p className="truncate text-2xl font-semibold">{formatStorage(stats.storage_used)}</p>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-5">
                    <section className={cn(panel, 'space-y-6 lg:col-span-3')}>
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="text-sm font-semibold">{t('Plan & Usage')}</h3>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {currentPlan?.expire_date ? (
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarClock className="h-3.5 w-3.5" />
                                            {currentPlan.is_trial ? t('Trial Expire On') : t('Expires on')} {formatDate(currentPlan.expire_date)}
                                        </span>
                                    ) : currentPlan ? (
                                        t('Your plan never expires')
                                    ) : (
                                        t('Please purchase a plan to continue.')
                                    )}
                                </p>
                            </div>
                            <Button size="sm" variant="outline" asChild>
                                <Link href={route('plans.index')}>{t('Manage Plan')}</Link>
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">{t('Users')}</span>
                                <span className="text-muted-foreground">
                                    {stats.total_users} / {unlimitedUsers ? t('Unlimited') : stats.user_limit}
                                </span>
                            </div>
                            <UsageBar percent={userPercent} />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">{t('Storage')}</span>
                                <span className="text-muted-foreground">
                                    {formatStorage(stats.storage_used)} / {unlimitedStorage ? t('Unlimited') : formatStorage(stats.storage_limit)}
                                </span>
                            </div>
                            <UsageBar percent={storagePercent} />
                        </div>

                        {resourceUsage.map((resource) => {
                            const unlimited = resource.limit === -1;
                            const percent = unlimited ? 0 : resource.limit === 0 ? 100 : (resource.used / resource.limit) * 100;
                            return (
                                <div key={resource.key} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium">{t(resource.label)}</span>
                                        <span className="text-muted-foreground">
                                            {resource.used} / {unlimited ? t('Unlimited') : resource.limit}
                                        </span>
                                    </div>
                                    <UsageBar percent={percent} />
                                </div>
                            );
                        })}
                    </section>

                    <section className={cn(panel, 'lg:col-span-2')}>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-semibold">{t('Recent Users')}</h3>
                            <Link href={route('users.index')} className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                                {t('View All')}
                                <ArrowUpRight className="h-3.5 w-3.5 rtl:-rotate-90" />
                            </Link>
                        </div>
                        {recentUsers.length === 0 ? (
                            <p className="py-10 text-center text-xs text-muted-foreground">{t('No users found')}</p>
                        ) : (
                            <ul className="divide-y divide-border/60">
                                {recentUsers.map((user) => (
                                    <li key={user.id} className="flex items-center justify-between gap-3 py-2.5">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">{user.name}</p>
                                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                                        </div>
                                        <span
                                            className={cn(
                                                'shrink-0 rounded-md px-2 py-1 text-[10px] font-medium',
                                                user.is_enable_login
                                                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                            )}
                                        >
                                            {user.is_enable_login ? t('Active') : t('Disabled')}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
