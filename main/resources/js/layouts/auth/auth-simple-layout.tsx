import { Link, usePage } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';
import { KeyRound, LogIn, MailCheck, ShieldCheck, UserPlus, LockKeyhole } from 'lucide-react';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useBrand } from '@/contexts/brand-context';
import { useFavicon } from '@/hooks/use-favicon';
import { getImagePath } from '@/utils/helpers';
import ApplicationLogo from '@/components/application-logo';
import CookieConsent from '@/components/cookie-consent';
import { useFlashMessages } from '@/hooks/useFlashMessages';

interface AuthLayoutProps {
    name?: string;
    title?: string;
    description?: string;
}

/** Icon shown on the card header, picked from the current auth page. */
function pageIcon(url: string) {
    if (url.includes('forgot-password')) return KeyRound;
    if (url.includes('reset-password')) return LockKeyhole;
    if (url.includes('verify-email')) return MailCheck;
    if (url.includes('confirm-password')) return ShieldCheck;
    if (url.includes('register')) return UserPlus;
    return LogIn;
}

export default function AuthSimpleLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    const { settings } = useBrand();
    const { adminAllSetting, ziggy } = usePage().props as any;
    const { url } = usePage();
    useFavicon();
    useFlashMessages();

    const logoSrc = settings.themeMode === 'dark' ? (settings.logo_light || settings.logo_dark) : (settings.logo_dark || settings.logo_light);
    const Icon = pageIcon(url || ziggy?.location || '');

    return (
        <div className="relative min-h-screen overflow-hidden bg-background">
            {/* Animated brand backdrop */}
            <div className="pointer-events-none absolute inset-0" aria-hidden>
                <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-primary/5 to-background" />
                <div className="auth-blob absolute -top-24 start-[10%] h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
                <div className="auth-blob auth-blob-slow absolute top-1/3 end-[5%] h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
                <div className="absolute start-1/2 top-[48%] h-[60rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/15" />
                <div className="absolute start-1/2 top-[48%] h-[44rem] w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent" />
            </div>

            {/* Top bar */}
            <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
                <Link href="/" className="inline-flex max-w-[170px] items-center gap-2">
                    {logoSrc ? (
                        <img src={getImagePath(logoSrc)} alt={settings.titleText || 'Logo'} className="h-9 w-auto" />
                    ) : (
                        <>
                            <ApplicationLogo className="h-8 w-8 text-primary" />
                            <span className="truncate text-lg font-semibold">{settings.titleText}</span>
                        </>
                    )}
                </Link>
                <LanguageSwitcher />
            </header>

            <main className="relative z-10 flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center px-4 pb-10">
                <div className="auth-card auth-rise w-full max-w-md">
                    <div className="rounded-[2rem] border border-primary/15 bg-card/85 p-6 shadow-xl shadow-primary/10 backdrop-blur-xl sm:p-9">
                        <div className="mb-7 text-center">
                            <span className="auth-pop mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-background text-primary shadow-lg shadow-primary/15 ring-1 ring-primary/15">
                                <Icon className="h-7 w-7" />
                            </span>
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
                            {description && <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">{description}</p>}
                        </div>

                        {children}
                    </div>
                </div>

                <p className="mt-6 text-center text-xs text-muted-foreground">
                    {settings.footerText || `© ${new Date().getFullYear()} ${settings.titleText || ''}. All rights reserved.`}
                </p>
            </main>

            <CookieConsent settings={adminAllSetting || {}} />
        </div>
    );
}
