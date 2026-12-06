import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import InstallerLayout from '@/layouts/installer-layout';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';

interface Requirement {
    name: string;
    check: boolean;
    current?: string;
}

interface Requirements {
    php: Requirement;
    extensions: Record<string, Requirement>;
}

interface Props {
    requirements: Requirements;
}

export default function Requirements({ requirements }: Props) {
    const { t } = useTranslation();
    const allPassed =
        requirements.php.check &&
        Object.values(requirements.extensions).every((ext) => ext.check);

    return (
        <InstallerLayout
            title={t('Installation - Requirements')}
            step="requirements"
            heading={t('Server Requirements')}
            footer={
                <>
                    <Link
                        href={route('installer.welcome')}
                        className="inline-flex items-center gap-2 py-2.5 px-4 border border-[#e6e4e6] rounded-lg text-sm font-medium text-[#2f3035] bg-[#fdfcfc] hover:bg-[#e6e4e6]/40 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t('Back')}</span>
                    </Link>
                    {allPassed ? (
                        <Link
                            href={route('installer.permissions')}
                            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg text-sm font-semibold text-[#fdfcfc] bg-[#f87941] hover:bg-[#e0652f] transition-colors shadow-sm"
                        >
                            <span>{t('Next')}</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    ) : (
                        <button
                            disabled
                            className="py-2.5 px-5 rounded-lg text-sm font-semibold text-[#fdfcfc] bg-[#b1b1b1] cursor-not-allowed"
                        >
                            {t('Fix Requirements First')}
                        </button>
                    )}
                </>
            }
        >
            <div className="rounded-xl border border-[#e6e4e6] divide-y divide-[#e6e4e6] overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-[#e6e4e6]/30">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#2f3035]">{requirements.php.name}</span>
                        {requirements.php.current && (
                            <span className="text-xs font-mono text-[#6f7075] bg-[#fdfcfc] border border-[#e6e4e6] rounded px-2 py-0.5">
                                {requirements.php.current}
                            </span>
                        )}
                    </div>
                    {requirements.php.check ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e6e4e6]">
                    {Object.entries(requirements.extensions).map(([key, ext]) => (
                        <div
                            key={key}
                            className="flex items-center justify-between px-4 py-2.5 border-b border-[#e6e4e6]/60"
                        >
                            <span className="text-sm text-[#2f3035]">{ext.name}</span>
                            {ext.check ? (
                                <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                            ) : (
                                <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </InstallerLayout>
    );
}
