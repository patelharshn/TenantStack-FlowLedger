import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import InstallerLayout from '@/layouts/installer-layout';
import { ArrowRight, Check, Copy, KeyRound, ShieldAlert } from 'lucide-react';

interface Props {
    credentials: {
        superadmin?: { email: string; password: string };
        company?: { email: string; password: string };
    };
}

export default function Final({ credentials }: Props) {
    const { t } = useTranslation();
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const copyValue = (key: string, value: string) => {
        navigator.clipboard?.writeText(value);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 1500);
    };

    const accounts = [
        credentials?.superadmin
            ? {
                  id: 'superadmin',
                  title: t('Super Admin Account'),
                  accent: 'bg-[#f87941] text-[#fdfcfc]',
                  email: credentials.superadmin.email,
                  password: credentials.superadmin.password,
              }
            : null,
        credentials?.company
            ? {
                  id: 'company',
                  title: t('Company Account'),
                  accent: 'bg-[#2f3035] text-[#fdfcfc]',
                  email: credentials.company.email,
                  password: credentials.company.password,
              }
            : null,
    ].filter(Boolean) as {
        id: string;
        title: string;
        accent: string;
        email: string;
        password: string;
    }[];

    return (
        <InstallerLayout
            title={t('Installation Complete')}
            step="final"
            heading={t('Installation Complete!')}
            subheading={t('Your application has been successfully installed and configured.')}
            footer={
                <>
                    <span />
                    <Link
                        href={route('dashboard')}
                        className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg text-sm font-semibold text-[#fdfcfc] bg-[#f87941] hover:bg-[#e0652f] transition-colors shadow-sm"
                    >
                        <span>{t('Go to Dashboard')}</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </>
            }
        >
            <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2f3035]">
                    <KeyRound className="h-4 w-4 text-[#f87941]" />
                    <span>{t('Default Login Credentials')}</span>
                </div>

                {/* Stacked One After One */}
                <div className="space-y-3">
                    {accounts.map((account) => (
                        <div
                            key={account.id}
                            className="rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] overflow-hidden"
                        >
                            <div className="px-4 py-2.5 bg-[#e6e4e6]/35 border-b border-[#e6e4e6] flex items-center justify-between">
                                <span className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-semibold ${account.accent}`}>
                                    {account.title}
                                </span>
                            </div>

                            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e6e4e6] bg-[#e6e4e6]/20 px-3 py-2">
                                    <div className="min-w-0">
                                        <span className="text-[11px] font-medium text-[#6f7075] block">
                                            {t('Email')}
                                        </span>
                                        <span className="text-sm font-mono font-semibold text-[#2f3035] truncate block">
                                            {account.email}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => copyValue(`${account.id}-email`, account.email)}
                                        className="p-1.5 rounded-md text-[#6f7075] hover:text-[#2f3035] hover:bg-[#e6e4e6]/60 shrink-0"
                                        title={t('Copy')}
                                    >
                                        {copiedKey === `${account.id}-email` ? (
                                            <Check className="h-4 w-4 text-green-600" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>

                                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e6e4e6] bg-[#e6e4e6]/20 px-3 py-2">
                                    <div className="min-w-0">
                                        <span className="text-[11px] font-medium text-[#6f7075] block">
                                            {t('Password')}
                                        </span>
                                        <span className="text-sm font-mono font-semibold text-[#2f3035] block">
                                            {account.password}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => copyValue(`${account.id}-pass`, account.password)}
                                        className="p-1.5 rounded-md text-[#6f7075] hover:text-[#2f3035] hover:bg-[#e6e4e6]/60 shrink-0"
                                        title={t('Copy')}
                                    >
                                        {copiedKey === `${account.id}-pass` ? (
                                            <Check className="h-4 w-4 text-green-600" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-[#f9b095]/20 border border-[#f9b095] rounded-xl p-3.5 flex items-center gap-2.5 text-xs text-[#2f3035]">
                    <ShieldAlert className="h-4 w-4 text-[#f87941] shrink-0" />
                    <span>
                        {t('Please change the default passwords after login and delete the installer files from your server.')}
                    </span>
                </div>
            </div>
        </InstallerLayout>
    );
}
