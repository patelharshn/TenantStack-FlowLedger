import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import InstallerLayout from '@/layouts/installer-layout';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';

interface Permission {
    name: string;
    path: string;
    check: boolean;
}

interface Props {
    permissions: Record<string, Permission>;
}

export default function Permissions({ permissions }: Props) {
    const { t } = useTranslation();
    const allPassed = Object.values(permissions).every((perm) => perm.check);

    return (
        <InstallerLayout
            title={t('Installation - Permissions')}
            step="permissions"
            heading={t('File Permissions')}
            footer={
                <>
                    <Link
                        href={route('installer.requirements')}
                        className="inline-flex items-center gap-2 py-2.5 px-4 border border-[#e6e4e6] rounded-lg text-sm font-medium text-[#2f3035] bg-[#fdfcfc] hover:bg-[#e6e4e6]/40 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t('Back')}</span>
                    </Link>
                    {allPassed ? (
                        <Link
                            href={route('installer.environment')}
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
                            {t('Fix Permissions First')}
                        </button>
                    )}
                </>
            }
        >
            <div className="space-y-4">
                <div className="rounded-xl border border-[#e6e4e6] divide-y divide-[#e6e4e6] overflow-hidden">
                    {Object.entries(permissions).map(([key, perm]) => (
                        <div key={key} className="flex items-center justify-between px-4 py-3.5 bg-[#fdfcfc]">
                            <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#2f3035]">{perm.name}</div>
                                <div className="text-xs font-mono text-[#6f7075] truncate">{perm.path}</div>
                            </div>
                            {perm.check ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 shrink-0">
                                    <CheckCircle2 className="h-4 w-4" />
                                    {t('Writable')}
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 shrink-0">
                                    <XCircle className="h-4 w-4" />
                                    {t('Not Writable')}
                                </span>
                            )}
                        </div>
                    ))}
                </div>

                {!allPassed && (
                    <code className="block text-xs font-mono bg-[#2f3035] text-[#fdfcfc] p-3.5 rounded-xl">
                        chmod -R 755 storage/
                        <br />
                        chmod -R 755 bootstrap/cache/
                    </code>
                )}
            </div>
        </InstallerLayout>
    );
}
