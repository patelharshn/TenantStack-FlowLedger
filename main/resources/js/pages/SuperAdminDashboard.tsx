import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Users, UserCheck, UserX, Image, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

interface Props {
    stats: { total_users: number; enabled_users: number; disabled_users: number; total_media: number };
    year: number;
    chartData: { month: string; users: number }[];
    recentUsers: { id: number; name: string; email: string; type: string; is_enable_login: boolean; created_at: string }[];
}

const panel = 'min-w-0 rounded-2xl border border-border/60 bg-card p-4 shadow-sm';

export default function SuperAdminDashboard({ stats, year, chartData, recentUsers = [] }: Props) {
    const { t } = useTranslation();

    const summaries = [
        { label: 'Total Users', value: stats.total_users, icon: Users, tone: 'bg-blue-500/10 text-blue-500', route: 'users.index' },
        { label: 'Active Users', value: stats.enabled_users, icon: UserCheck, tone: 'bg-emerald-500/10 text-emerald-600', route: 'users.index' },
        { label: 'Disabled Users', value: stats.disabled_users, icon: UserX, tone: 'bg-rose-500/10 text-rose-500', route: 'users.index' },
        { label: 'Media Files', value: stats.total_media, icon: Image, tone: 'bg-violet-500/10 text-violet-500', route: 'media-library' },
    ];

    return (
        <AuthenticatedLayout header={t('Dashboard')}>
            <Head title={t('Dashboard')} />

            <div className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {summaries.map(({ label, value, icon: Icon, tone, route: name }) => (
                        <Link key={label} href={route(name)} className={cn(panel, 'flex items-center gap-4 transition-shadow hover:shadow-md')}>
                            <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl', tone)}>
                                <Icon className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-xs text-muted-foreground">{t(label)}</p>
                                <p className="text-2xl font-semibold">{value}</p>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-5">
                    <section className={cn(panel, 'lg:col-span-3')}>
                        <h3 className="mb-3 text-sm font-semibold">{t('New Users')} ({year})</h3>
                        <div className="h-64 text-xs text-muted-foreground" dir="ltr">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="month" tickLine={false} axisLine={false} />
                                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                                    <Tooltip />
                                    <Bar dataKey="users" name={t('Users')} fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </section>

                    <section className={cn(panel, 'lg:col-span-2')}>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-semibold">{t('Recent Users')}</h3>
                            <Link href={route('users.index')} className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                                {t('View All')}<ArrowUpRight className="h-3.5 w-3.5 rtl:-rotate-90" />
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
                                        <span className={cn('shrink-0 rounded-md px-2 py-1 text-[10px] font-medium', user.is_enable_login ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400')}>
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
