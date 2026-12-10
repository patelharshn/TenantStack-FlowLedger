import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { SetupLoadingOverlay } from '@/components/LoadingAnimation';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    Box,
    Check,
    CheckCircle2,
    Database,
    RefreshCw,
    ShieldCheck,
} from 'lucide-react';

interface Props {
    hasUpdates: boolean;
    pendingMigrations: string[];
    version: string;
    releaseDate: string;
}

export default function UpdaterIndex({ hasUpdates, pendingMigrations, version, releaseDate }: Props) {
    const { t } = useTranslation();
    const [updating, setUpdating] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [error, setError] = useState('');

    const runUpdate = async () => {
        setUpdating(true);
        setError('');

        try {
            const response = await axios.post(route('updater.update'));

            if (response.data.success) {
                setCompleted(true);
                setTimeout(() => {
                    window.location.href = route('dashboard');
                }, 2000);
            } else {
                setError(response.data.message);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Update failed');
        } finally {
            setUpdating(false);
        }
    };

    const steps = [
        { id: 'check', title: t('Check'), icon: RefreshCw },
        { id: 'migrate', title: t('Migrate'), icon: Database },
        { id: 'complete', title: t('Complete'), icon: ShieldCheck },
    ];

    const currentIndex = completed || !hasUpdates ? 2 : updating ? 1 : 0;

    return (
        <>
            <Head title={t('System Updater')} />

            {updating && (
                <SetupLoadingOverlay
                    title={t('Installing System Update...')}
                    steps={[
                        t('Checking pending migrations...'),
                        t('Updating database schema...'),
                        t('Finalizing system update...'),
                    ]}
                />
            )}

            <div className="min-h-screen bg-[#e6e4e6]/55 text-[#2f3035] flex flex-col items-center justify-center p-4 sm:p-6">
                {/* Mobile Step Bar */}
                <div className="w-full max-w-4xl lg:hidden mb-3 bg-[#fdfcfc] border border-[#e6e4e6] rounded-xl px-4 py-3">
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                        <span>{steps[currentIndex]?.title}</span>
                        <span className="text-primary">
                            {currentIndex + 1} / {steps.length}
                        </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#e6e4e6] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary rounded-full transition-all duration-300"
                            style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Main Split Card (matches InstallerLayout) */}
                <div className="w-full max-w-4xl bg-[#fdfcfc] border border-[#e6e4e6] rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-setup-enter">
                    {/* Compact Charcoal Stepper Rail */}
                    <aside className="hidden lg:flex lg:col-span-4 bg-[#2f3035] text-[#fdfcfc] p-6 flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-2.5 mb-8">
                                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-[#fdfcfc]">
                                    <Box className="h-4 w-4" />
                                </div>
                                <span className="font-bold text-sm tracking-wide uppercase text-[#fdfcfc]">
                                    {t('Updater')}
                                </span>
                            </div>

                            <nav aria-label="Update steps" className="space-y-1.5">
                                {steps.map((item, idx) => {
                                    const isCompleted = idx < currentIndex || (completed && idx === currentIndex);
                                    const isCurrent = idx === currentIndex && !completed;
                                    const Icon = item.icon;

                                    return (
                                        <div
                                            key={item.id}
                                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all ${
                                                isCurrent
                                                    ? 'bg-primary text-[#fdfcfc] font-semibold'
                                                    : isCompleted
                                                    ? 'text-[#fdfcfc]/85'
                                                    : 'text-[#b1b1b1]/70'
                                            }`}
                                        >
                                            <div
                                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs border ${
                                                    isCompleted
                                                        ? 'bg-[#16A34A] border-[#16A34A] text-white'
                                                        : isCurrent
                                                        ? 'bg-[#fdfcfc] border-[#fdfcfc] text-primary'
                                                        : 'border-[#b1b1b1]/30 text-[#b1b1b1]/70'
                                                }`}
                                            >
                                                {isCompleted ? (
                                                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                                ) : (
                                                    <Icon className="h-3.5 w-3.5" />
                                                )}
                                            </div>
                                            <span className="text-sm">{item.title}</span>
                                        </div>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-[#b1b1b1]">
                            <span className="h-2 w-2 rounded-full bg-primary" />
                            <span>
                                {t('Step')} {currentIndex + 1} / {steps.length}
                            </span>
                        </div>
                    </aside>

                    {/* Right Content Area */}
                    <section className="lg:col-span-8 flex flex-col justify-between bg-[#fdfcfc]">
                        <div>
                            <div className="px-6 sm:px-8 pt-7 pb-4 border-b border-[#e6e4e6] flex items-center justify-between gap-4">
                                <div>
                                    <h1 className="text-xl font-bold text-[#2f3035] tracking-tight">
                                        {t('System Updater')}
                                    </h1>
                                    <p className="text-sm text-[#6f7075] mt-1">
                                        {completed
                                            ? t('System updated successfully!')
                                            : hasUpdates
                                            ? `${pendingMigrations.length} ${t('Pending Updates')}`
                                            : t('System is up to date')}
                                    </p>
                                    <p className="text-xs text-[#6f7075] mt-1">
                                        {t('Current version')}: v{version} ({releaseDate})
                                    </p>
                                </div>
                                <span className="hidden sm:inline-flex shrink-0 rounded-full bg-primary/20 border border-primary/60 px-2.5 py-1 text-xs font-semibold text-primary">
                                    {currentIndex + 1} / {steps.length}
                                </span>
                            </div>

                            <div className="px-6 sm:px-8 py-6 space-y-4 animate-setup-enter">
                                {error && (
                                    <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5">
                                        <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                                        <p className="text-sm text-red-700">{error}</p>
                                    </div>
                                )}

                                {completed && (
                                    <div className="p-5 bg-green-50 border border-green-200 rounded-xl flex items-center gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                                            <CheckCircle2 className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-green-900">
                                                {t('System updated successfully!')}
                                            </p>
                                            <p className="text-xs text-green-700 mt-0.5">
                                                {t('Redirecting to dashboard...')}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {!hasUpdates && !completed ? (
                                    <div className="py-8 text-center">
                                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-50 border border-green-200 text-green-600">
                                            <CheckCircle2 className="h-6 w-6" />
                                        </div>
                                        <h3 className="text-base font-bold text-[#2f3035]">
                                            {t('System is up to date')}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-[#6f7075] mt-1">
                                            {t('No pending migrations found.')}
                                        </p>
                                    </div>
                                ) : !completed ? (
                                    <>
                                        <div className="rounded-xl border border-[#e6e4e6] overflow-hidden">
                                            <div className="px-4 py-2.5 bg-[#e6e4e6]/35 border-b border-[#e6e4e6] text-xs font-semibold text-[#2f3035] flex items-center justify-between">
                                                <span>{t('Migrations to run')}</span>
                                                <span className="font-mono text-primary">{pendingMigrations.length}</span>
                                            </div>
                                            <div className="max-h-48 overflow-y-auto divide-y divide-[#e6e4e6] bg-[#fdfcfc]">
                                                {pendingMigrations.map((migration, index) => (
                                                    <div key={index} className="px-4 py-2.5 flex items-center gap-3 text-xs sm:text-sm">
                                                        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#e6e4e6]/60 text-[#2f3035] font-mono text-xs shrink-0">
                                                            {index + 1}
                                                        </span>
                                                        <span className="font-mono text-[#2f3035] truncate">{migration}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="bg-primary/20 border border-primary/40 rounded-xl p-3.5 flex items-center gap-2.5 text-xs text-[#2f3035]">
                                            <AlertTriangle className="h-4 w-4 text-primary shrink-0" />
                                            <span>
                                                {t('Please backup your database before proceeding and do not close this page.')}
                                            </span>
                                        </div>
                                    </>
                                ) : null}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 sm:px-8 py-4 bg-[#e6e4e6]/30 border-t border-[#e6e4e6] flex items-center justify-between gap-3">
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-2 py-2.5 px-4 border border-[#e6e4e6] rounded-lg text-sm font-medium text-[#2f3035] bg-[#fdfcfc] hover:bg-[#e6e4e6]/40 transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>{t('Back')}</span>
                            </Link>

                            <div>
                                {hasUpdates && !completed && (
                                    <Button
                                        onClick={runUpdate}
                                        disabled={updating}
                                        className="bg-primary hover:bg-primary/90 text-[#fdfcfc] font-semibold px-5"
                                    >
                                        {updating ? t('Updating...') : t('Run Update')}
                                    </Button>
                                )}

                                {completed && (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors"
                                    >
                                        <span>{t('Continue to Dashboard')}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
