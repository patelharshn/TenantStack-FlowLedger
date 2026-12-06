import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import InstallerLayout from '@/layouts/installer-layout';
import { ArrowRight, Database, FolderLock, Server, Settings2 } from 'lucide-react';

export default function Welcome() {
    const { t } = useTranslation();

    const steps = [
        { icon: Server, label: t('Check server requirements') },
        { icon: FolderLock, label: t('Verify file permissions') },
        { icon: Settings2, label: t('Configure environment') },
        { icon: Database, label: t('Setup database') },
    ];

    return (
        <InstallerLayout
            title={t('Installation - Welcome')}
            step="welcome"
            heading={t('Welcome to Installation')}
            subheading={t('Follow the steps below to complete setup.')}
            footer={
                <>
                    <span />
                    <Link
                        href={route('installer.requirements')}
                        className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg text-sm font-semibold text-[#fdfcfc] bg-[#f87941] hover:bg-[#e0652f] transition-colors shadow-sm"
                    >
                        <span>{t('Start Installation')}</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </>
            }
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {steps.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                        <div
                            key={idx}
                            className="flex items-center gap-3 rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] p-4"
                        >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f9b095]/20 text-[#f87941]">
                                <Icon className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium text-[#2f3035]">{item.label}</span>
                        </div>
                    );
                })}
            </div>
        </InstallerLayout>
    );
}
