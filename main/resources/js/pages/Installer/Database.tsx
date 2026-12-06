import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import InstallerLayout from '@/layouts/installer-layout';
import { SetupLoadingOverlay } from '@/components/LoadingAnimation';
import { ArrowLeft, CheckCircle2, Database as DatabaseIcon } from 'lucide-react';

export default function Database() {
    const { t } = useTranslation();
    const { post, processing, errors } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('installer.database.store'));
    };

    const actions = [
        t('Run database migrations'),
        t('Seed initial data'),
        t('Create default roles and permissions'),
        t('Setup system settings'),
    ];

    return (
        <InstallerLayout
            title={t('Installation - Database Setup')}
            step="database"
            heading={t('Database Setup')}
            subheading={t('Create database tables and seed initial data.')}
            footer={
                <>
                    <Link
                        href={route('installer.environment')}
                        className="inline-flex items-center gap-2 py-2.5 px-4 border border-[#e6e4e6] rounded-lg text-sm font-medium text-[#2f3035] bg-[#fdfcfc] hover:bg-[#e6e4e6]/40 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t('Back')}</span>
                    </Link>
                    <button
                        type="submit"
                        form="database-form"
                        disabled={processing}
                        className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg text-sm font-semibold text-[#fdfcfc] bg-[#f87941] hover:bg-[#e0652f] disabled:opacity-50 transition-colors shadow-sm"
                    >
                        <DatabaseIcon className="h-4 w-4" />
                        <span>{processing ? t('Setting up Database...') : t('Setup Database')}</span>
                    </button>
                </>
            }
        >
            {processing && (
                <SetupLoadingOverlay
                    title={t('Setting up database...')}
                    steps={[
                        t('Running database migrations...'),
                        t('Creating roles and permissions...'),
                        t('Seeding initial settings...'),
                    ]}
                />
            )}

            <form id="database-form" onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {actions.map((item, idx) => (
                        <div
                            key={idx}
                            className="flex items-center gap-2.5 rounded-xl bg-[#fdfcfc] border border-[#e6e4e6] px-4 py-3 text-sm text-[#2f3035]"
                        >
                            <CheckCircle2 className="h-4 w-4 text-[#f87941] shrink-0" />
                            <span>{item}</span>
                        </div>
                    ))}
                </div>

                {(errors as any).database && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                        <p className="text-sm text-red-700">{(errors as any).database}</p>
                    </div>
                )}
            </form>
        </InstallerLayout>
    );
}
