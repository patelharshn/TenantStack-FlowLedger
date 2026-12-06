import { ReactNode } from 'react';
import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import {
    Box,
    Check,
    Database,
    FolderLock,
    Rocket,
    Server,
    Settings2,
    ShieldCheck,
} from 'lucide-react';

export type InstallerStepId =
    | 'welcome'
    | 'requirements'
    | 'permissions'
    | 'environment'
    | 'database'
    | 'final';

interface InstallerLayoutProps {
    title: string;
    step: InstallerStepId;
    heading: string;
    subheading?: string;
    children: ReactNode;
    footer?: ReactNode;
}

const STEPS: {
    id: InstallerStepId;
    title: string;
    icon: typeof Rocket;
}[] = [
    { id: 'welcome', title: 'Welcome', icon: Rocket },
    { id: 'requirements', title: 'Requirements', icon: Server },
    { id: 'permissions', title: 'Permissions', icon: FolderLock },
    { id: 'environment', title: 'Environment', icon: Settings2 },
    { id: 'database', title: 'Database', icon: Database },
    { id: 'final', title: 'Complete', icon: ShieldCheck },
];

/**
 * Minimal, white-label split-rail setup wizard layout.
 */
export default function InstallerLayout({
    title,
    step,
    heading,
    subheading,
    children,
    footer,
}: InstallerLayoutProps) {
    const { t } = useTranslation();
    const currentIndex = STEPS.findIndex((s) => s.id === step);

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-[#e6e4e6]/55 text-[#2f3035] flex flex-col items-center justify-center p-4 sm:p-6">
                {/* Mobile Step Bar */}
                <div className="w-full max-w-4xl lg:hidden mb-3 bg-[#fdfcfc] border border-[#e6e4e6] rounded-xl px-4 py-3">
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                        <span>{t(STEPS[currentIndex]?.title || '')}</span>
                        <span className="text-primary">
                            {currentIndex + 1} / {STEPS.length}
                        </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#e6e4e6] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary rounded-full transition-all duration-300"
                            style={{ width: `${((currentIndex + 1) / STEPS.length) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Main Split Card */}
                <div className="w-full max-w-4xl bg-[#fdfcfc] border border-[#e6e4e6] rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-setup-enter">
                    {/* Compact Charcoal Stepper Rail */}
                    <aside className="hidden lg:flex lg:col-span-4 bg-[#2f3035] text-[#fdfcfc] p-6 flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-2.5 mb-8">
                                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-[#fdfcfc]">
                                    <Box className="h-4 w-4" />
                                </div>
                                <span className="font-bold text-sm tracking-wide uppercase text-[#fdfcfc]">
                                    {t('Setup')}
                                </span>
                            </div>

                            <nav aria-label="Installation steps" className="space-y-1.5">
                                {STEPS.map((item, idx) => {
                                    const isCompleted = idx < currentIndex;
                                    const isCurrent = idx === currentIndex;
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
                                            <span className="text-sm">{t(item.title)}</span>
                                        </div>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-[#b1b1b1]">
                            <span className="h-2 w-2 rounded-full bg-primary" />
                            <span>{t('Step')} {currentIndex + 1} / {STEPS.length}</span>
                        </div>
                    </aside>

                    {/* Right Content Area */}
                    <section className="lg:col-span-8 flex flex-col justify-between bg-[#fdfcfc]">
                        <div>
                            <div className="px-6 sm:px-8 pt-7 pb-4 border-b border-[#e6e4e6] flex items-center justify-between gap-4">
                                <div>
                                    <h1 className="text-xl font-bold text-[#2f3035] tracking-tight">
                                        {heading}
                                    </h1>
                                    {subheading && (
                                        <p className="text-sm text-[#6f7075] mt-1">{subheading}</p>
                                    )}
                                </div>
                                <span className="hidden sm:inline-flex shrink-0 rounded-full bg-primary/20 border border-primary/60 px-2.5 py-1 text-xs font-semibold text-primary">
                                    {currentIndex + 1} / {STEPS.length}
                                </span>
                            </div>

                            <div className="px-6 sm:px-8 py-6 animate-setup-enter">
                                {children}
                            </div>
                        </div>

                        {footer && (
                            <div className="px-6 sm:px-8 py-4 bg-[#e6e4e6]/30 border-t border-[#e6e4e6] flex items-center justify-between gap-3">
                                {footer}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
