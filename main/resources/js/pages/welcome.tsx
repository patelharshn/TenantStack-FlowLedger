import { FormEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { BrandProvider } from '@/contexts/brand-context';
import { useFavicon } from '@/hooks/use-favicon';
import ApplicationLogo from '@/components/application-logo';
import CookieConsent from '@/components/cookie-consent';
import { getImagePath } from '@/utils/helpers';
import {
    ArrowRight,
    Check,
    ChevronDown,
    Clock,
    CreditCard,
    FolderOpen,
    Globe,
    Layers,
    Lock,
    Mail,
    Menu,
    MessageSquare,
    Send,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';

interface Plan {
    id: number;
    name: string;
    description?: string | null;
    number_of_users: number;
    free_plan: boolean;
    package_price_monthly: string | number;
    package_price_yearly: string | number;
    storage_limit: number;
    max_projects?: number;
    max_tasks?: number;
    max_clients?: number;
    max_invoices?: number;
    trial: boolean;
    trial_days?: number | null;
}

interface WelcomeProps {
    plans?: Plan[];
    canRegister?: boolean;
    landingSettings?: Record<string, string>;
}

interface HeaderMenuConfig {
    label: string;
    href: string;
}

interface FeatureConfig {
    icon: string;
    title: string;
    desc: string;
}

interface StepConfig {
    num: string;
    title: string;
    desc: string;
}

const ICON_MAP: Record<string, typeof Layers> = {
    layers: Layers,
    lock: Lock,
    'credit-card': CreditCard,
    folder: FolderOpen,
    mail: Mail,
    globe: Globe,
    shield: ShieldCheck,
    users: Users,
};

function parseJsonArray<T>(raw: unknown, fallback: T[]): T[] {
    if (Array.isArray(raw)) return raw as T[];
    if (typeof raw === 'string' && raw.trim()) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed as T[];
        } catch {
            return fallback;
        }
    }
    return fallback;
}

const isEnabled = (val: unknown, fallback = true) => {
    if (val === undefined || val === null || val === '') return fallback;
    return val === true || val === '1' || val === 1 || val === 'true';
};

const isExternalHref = (href: string) =>
    /^(https?:\/\/|mailto:|tel:)/i.test(href.trim());

function LandingContent({ plans = [], canRegister = true, landingSettings = {} }: WelcomeProps) {
    const { t } = useTranslation();
    const { auth, adminAllSetting = {} } = usePage().props as any;
    const lp = { ...adminAllSetting, ...landingSettings };
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [logoError, setLogoError] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [contactForm, setContactForm] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [contactSubmitting, setContactSubmitting] = useState(false);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

    useFavicon();

    const isAuthenticated = Boolean(auth?.user?.id);
    const appName = adminAllSetting?.titleText || 'Tenant Stack';
    const footerText =
        adminAllSetting?.footerText ||
        `© ${new Date().getFullYear()} ${appName}. All rights reserved.`;
    const currencySymbol = adminAllSetting?.currencySymbol || '$';

    // Superadmin Brand Logo
    const brandLogoUrl =
        !logoError && adminAllSetting?.logo_dark
            ? getImagePath(adminAllSetting.logo_dark)
            : '';

    // Dynamic Landing Page Settings
    const showHeaderNav = isEnabled(lp?.lp_header_show_nav, true);
    const headerLoginText = lp?.lp_header_login_text || t('Log in');
    const headerCtaText = lp?.lp_header_cta_text || t('Get Started');
    const headerMenus = parseJsonArray<HeaderMenuConfig>(lp?.lp_header_menus, [
        { label: t('Features'), href: '#features' },
        { label: t('Pricing'), href: '#pricing' },
        { label: t('How It Works'), href: '#how-it-works' },
        { label: t('Contact Us'), href: '#contact' },
    ]).filter((m) => m && m.label?.trim());

    // Measure available navbar width to automatically move overflowing menus into "More"
    const navContainerRef = useRef<HTMLDivElement | null>(null);
    const measureItemsRef = useRef<(HTMLSpanElement | null)[]>([]);
    const moreBtnMeasureRef = useRef<HTMLSpanElement | null>(null);
    const moreDropdownRef = useRef<HTMLDivElement | null>(null);
    const [visibleCount, setVisibleCount] = useState<number>(headerMenus.length);

    const recalculateNav = useCallback(() => {
        const container = navContainerRef.current;
        if (!container) return;

        const availableWidth = container.clientWidth;
        if (availableWidth <= 0) return;

        const gap = 24; // gap-6 = 24px
        const moreWidth = (moreBtnMeasureRef.current?.offsetWidth || 72) + gap;
        const itemWidths = headerMenus.map(
            (_, idx) => (measureItemsRef.current[idx]?.offsetWidth || 0) + gap
        );

        const totalAll = itemWidths.reduce((sum, w) => sum + w, 0) - gap;
        if (totalAll <= availableWidth) {
            setVisibleCount(headerMenus.length);
            return;
        }

        let used = 0;
        let fit = 0;
        for (let i = 0; i < itemWidths.length; i++) {
            const w = itemWidths[i];
            if (used + w + moreWidth <= availableWidth) {
                used += w;
                fit++;
            } else {
                break;
            }
        }
        setVisibleCount(Math.max(0, fit));
    }, [headerMenus]);

    useLayoutEffect(() => {
        recalculateNav();
    }, [recalculateNav]);

    useEffect(() => {
        const container = navContainerRef.current;
        if (!container || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => recalculateNav());
        observer.observe(container);
        return () => observer.disconnect();
    }, [recalculateNav]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (moreDropdownRef.current && !moreDropdownRef.current.contains(e.target as Node)) {
                setMoreOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const visibleMenus = headerMenus.slice(0, visibleCount);
    const overflowMenus = headerMenus.slice(visibleCount);

    const heroBadge = lp?.lp_hero_badge || t('Multi-Tenant SaaS Platform');
    const heroTitle =
        lp?.lp_hero_title ||
        t('Manage your tenants, teams, and subscriptions in one place.');
    const heroSubtitle =
        lp?.lp_hero_subtitle ||
        t('Launch and scale your SaaS business with built-in tenant isolation, role-based permissions, flexible billing plans, and real-time analytics.');
    const heroPrimaryBtn = lp?.lp_hero_primary_btn || t('Start Free Trial');
    const heroSecondaryBtn = lp?.lp_hero_secondary_btn || t('View Pricing');
    const heroHighlights = parseJsonArray<string>(lp?.lp_hero_highlights, [
        t('Role-Based Security'),
        t('Stripe, PayPal & Bank Transfer'),
        t('Unlimited Staff Management'),
    ]);
    const heroCardBadge = lp?.lp_hero_card_badge || t('Live Ready');
    const heroCardItems = parseJsonArray<string>(lp?.lp_hero_card_items, [
        t('Super Admin & Company Dashboards'),
        t('Automated Invoices & Coupon Engine'),
        t('Custom Brand & Theme Controls'),
    ]);

    const showFeatures = isEnabled(lp?.lp_features_enabled, true);
    const featuresTag = lp?.lp_features_tag || t('Features');
    const featuresTitle =
        lp?.lp_features_title ||
        t('Everything you need to run a multi-tenant business');
    const features = parseJsonArray<FeatureConfig>(lp?.lp_features_items, [
        {
            icon: 'layers',
            title: t('Multi-Tenant Workspaces'),
            desc: t('Isolated tenant accounts with dedicated dashboards, team members, and settings.'),
        },
        {
            icon: 'lock',
            title: t('Roles & Permissions'),
            desc: t('Granular role-based access control, user impersonation, and login history tracking.'),
        },
        {
            icon: 'credit-card',
            title: t('SaaS Subscriptions & Billing'),
            desc: t('Built-in plans, discount coupons, invoices, Stripe, PayPal, and bank transfer approvals.'),
        },
        {
            icon: 'folder',
            title: t('Media Library'),
            desc: t('Centralized file and asset manager with directory organization and storage limits.'),
        },
        {
            icon: 'mail',
            title: t('Email Templates & Alerts'),
            desc: t('Multi-language email templates and configurable notification triggers out of the box.'),
        },
        {
            icon: 'globe',
            title: t('Multi-Language & RTL'),
            desc: t('Built-in translation manager and full Left-to-Right / Right-to-Left layout support.'),
        },
    ]);

    const showPricing = isEnabled(lp?.lp_pricing_enabled, true);
    const pricingTag = lp?.lp_pricing_tag || t('Pricing Plans');
    const pricingTitle = lp?.lp_pricing_title || t('Simple, transparent pricing');

    const showSteps = isEnabled(lp?.lp_steps_enabled, true);
    const stepsTag = lp?.lp_steps_tag || t('How It Works');
    const stepsTitle = lp?.lp_steps_title || t('Up and running in minutes');
    const steps = parseJsonArray<StepConfig>(lp?.lp_steps_items, [
        {
            num: '01',
            title: t('Create Your Account'),
            desc: t('Register your company workspace in seconds and start with a free or trial plan.'),
        },
        {
            num: '02',
            title: t('Invite Your Team'),
            desc: t('Assign roles, permissions, and manage staff access from one clean dashboard.'),
        },
        {
            num: '03',
            title: t('Scale With Confidence'),
            desc: t('Upgrade plans anytime, track orders, and customize your brand appearance.'),
        },
    ]);

    const showContact = isEnabled(lp?.lp_contact_enabled, true);
    const contactTag = lp?.lp_contact_tag || t('Contact Us');
    const contactTitle = lp?.lp_contact_title || t('Have questions? Get in touch.');
    const contactSubtitle =
        lp?.lp_contact_subtitle ||
        t('Reach out to our team for custom plans, onboarding assistance, or technical questions.');
    const contactEmail = lp?.lp_contact_email || 'support@example.com';
    const contactResponseTime =
        lp?.lp_contact_response_time || t('Within 24 business hours');
    const contactSalesNote =
        lp?.lp_contact_sales_note || t('Dedicated workspace setup help');

    const showNewsletter = isEnabled(lp?.lp_newsletter_enabled, true);
    const newsletterTag = lp?.lp_newsletter_tag || t('Newsletter');
    const newsletterTitle =
        lp?.lp_newsletter_title || t('Stay updated with product releases');
    const newsletterSubtitle =
        lp?.lp_newsletter_subtitle ||
        t('Get occasional updates on new features, tips, and platform improvements.');
    const newsletterPlaceholder =
        lp?.lp_newsletter_placeholder || t('Enter your email');
    const newsletterBtn = lp?.lp_newsletter_btn || t('Subscribe');

    const handleContactSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (contactSubmitting) return;
        setContactSubmitting(true);
        try {
            const response = await axios.post(route('contact.store'), contactForm);
            toast.success(
                response.data?.message ||
                    t('Thank you for reaching out! Our team will get back to you shortly.')
            );
            setContactForm({ name: '', email: '', subject: '', message: '' });
        } catch (err: any) {
            const msg =
                err.response?.data?.message ||
                t('Failed to send message. Please check your details and try again.');
            toast.error(msg);
        } finally {
            setContactSubmitting(false);
        }
    };

    const handleNewsletterSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!newsletterEmail.trim() || newsletterSubmitting) return;
        setNewsletterSubmitting(true);
        try {
            const response = await axios.post(route('newsletter.store'), {
                email: newsletterEmail.trim(),
            });
            toast.success(
                response.data?.message || t('Subscribed! You will receive our latest updates.')
            );
            setNewsletterEmail('');
        } catch (err: any) {
            const msg =
                err.response?.data?.errors?.email?.[0] ||
                err.response?.data?.message ||
                t('Failed to subscribe. Please try again.');
            toast.error(msg);
        } finally {
            setNewsletterSubmitting(false);
        }
    };

    return (
        <>
            <Head title={adminAllSetting?.metaTitle || appName} />

            <div className="min-h-screen bg-[#fdfcfc] text-[#2f3035] flex flex-col">
                {/* 1. Header / Navigation */}
                <header className="sticky top-0 z-40 bg-[#fdfcfc]/95 backdrop-blur-sm border-b border-[#e6e4e6]">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                        {/* Brand Logo from Superadmin Brand Settings */}
                        <Link href={route('home')} className="flex items-center gap-2.5 shrink-0">
                            {brandLogoUrl ? (
                                <img
                                    src={brandLogoUrl}
                                    alt={appName}
                                    className="h-8 max-w-[160px] w-auto object-contain"
                                    onError={() => setLogoError(true)}
                                />
                            ) : (
                                <>
                                    <ApplicationLogo className="h-8 w-auto text-primary fill-current" />
                                    <span className="font-bold text-base tracking-tight text-[#2f3035]">
                                        {appName}
                                    </span>
                                </>
                            )}
                        </Link>

                        {/* Dynamic Desktop Navigation with Automatic "More" Overflow */}
                        {showHeaderNav && headerMenus.length > 0 && (
                            <div
                                ref={navContainerRef}
                                className="hidden md:flex flex-1 items-center justify-center min-w-0 relative"
                            >
                                {/* Off-screen measurement row */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none invisible absolute flex items-center gap-6 whitespace-nowrap text-sm font-medium"
                                >
                                    {headerMenus.map((menu, idx) => (
                                        <span
                                            key={idx}
                                            ref={(el) => {
                                                measureItemsRef.current[idx] = el;
                                            }}
                                        >
                                            {menu.label}
                                        </span>
                                    ))}
                                    <span ref={moreBtnMeasureRef} className="inline-flex items-center gap-1">
                                        {t('More')}
                                        <ChevronDown className="h-3.5 w-3.5" />
                                    </span>
                                </div>

                                <nav className="flex items-center gap-6 text-sm font-medium text-[#6f7075] whitespace-nowrap">
                                    {visibleMenus.map((menu, idx) => {
                                        const external = isExternalHref(menu.href);
                                        return (
                                            <a
                                                key={idx}
                                                href={menu.href || '#'}
                                                target={external ? '_blank' : undefined}
                                                rel={external ? 'noopener noreferrer' : undefined}
                                                className="hover:text-[#2f3035] transition-colors"
                                            >
                                                {menu.label}
                                            </a>
                                        );
                                    })}

                                    {overflowMenus.length > 0 && (
                                        <div className="relative" ref={moreDropdownRef}>
                                            <button
                                                type="button"
                                                onClick={() => setMoreOpen((prev) => !prev)}
                                                className="inline-flex items-center gap-1 text-[#2f3035] font-semibold hover:text-primary transition-colors"
                                            >
                                                <span>{t('More')}</span>
                                                <ChevronDown
                                                    className={`h-3.5 w-3.5 transition-transform ${
                                                        moreOpen ? 'rotate-180' : ''
                                                    }`}
                                                />
                                            </button>

                                            {moreOpen && (
                                                <div className="absolute end-0 mt-2 w-48 rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] shadow-lg py-1.5 z-50">
                                                    {overflowMenus.map((menu, idx) => {
                                                        const external = isExternalHref(menu.href);
                                                        return (
                                                            <a
                                                                key={idx}
                                                                href={menu.href || '#'}
                                                                target={external ? '_blank' : undefined}
                                                                rel={external ? 'noopener noreferrer' : undefined}
                                                                onClick={() => setMoreOpen(false)}
                                                                className="block px-4 py-2 text-sm text-[#2f3035] hover:bg-[#e6e4e6]/45 hover:text-primary transition-colors truncate"
                                                            >
                                                                {menu.label}
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </nav>
                            </div>
                        )}

                        {/* Right Actions (Desktop) + Mobile 3-line Toggle */}
                        <div className="flex items-center gap-2.5 shrink-0">
                            <div className="hidden md:flex items-center gap-2.5">
                                {isAuthenticated ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary/90 px-4 py-2 text-sm font-semibold text-[#fdfcfc] transition-colors"
                                    >
                                        <span>{t('Dashboard')}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#2f3035] hover:bg-[#e6e4e6]/50 transition-colors"
                                        >
                                            {headerLoginText}
                                        </Link>
                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary/90 px-4 py-2 text-sm font-semibold text-[#fdfcfc] transition-colors shadow-sm"
                                            >
                                                <span>{headerCtaText}</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen((prev) => !prev)}
                                className="md:hidden p-2 rounded-lg border border-[#e6e4e6] text-[#2f3035] hover:bg-[#e6e4e6]/40 transition-colors"
                                aria-label={t('Toggle Menu')}
                            >
                                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile 3-Line Menu Drawer (Nav Links + Auth Buttons) */}
                    {mobileMenuOpen && (
                        <div className="md:hidden border-t border-[#e6e4e6] bg-[#fdfcfc] px-4 py-4 space-y-3">
                            {showHeaderNav && headerMenus.length > 0 && (
                                <div className="space-y-1">
                                    {headerMenus.map((menu, idx) => {
                                        const external = isExternalHref(menu.href);
                                        return (
                                            <a
                                                key={idx}
                                                href={menu.href || '#'}
                                                target={external ? '_blank' : undefined}
                                                rel={external ? 'noopener noreferrer' : undefined}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className="block rounded-lg px-3 py-2 text-sm font-medium text-[#2f3035] hover:bg-[#e6e4e6]/40"
                                            >
                                                {menu.label}
                                            </a>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="pt-2 border-t border-[#e6e4e6] flex flex-col gap-2">
                                {isAuthenticated ? (
                                    <Link
                                        href={route('dashboard')}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/90 px-4 py-2.5 text-sm font-semibold text-[#fdfcfc] transition-colors"
                                    >
                                        <span>{t('Dashboard')}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="w-full text-center rounded-lg border border-[#e6e4e6] px-4 py-2.5 text-sm font-semibold text-[#2f3035] hover:bg-[#e6e4e6]/40 transition-colors"
                                        >
                                            {headerLoginText}
                                        </Link>
                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary hover:bg-primary/90 px-4 py-2.5 text-sm font-semibold text-[#fdfcfc] transition-colors shadow-sm"
                                            >
                                                <span>{headerCtaText}</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </header>

                {/* 2. Hero Section */}
                <section className="py-16 sm:py-24 px-4 sm:px-6 border-b border-[#e6e4e6]">
                    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        <div className="lg:col-span-7 space-y-6">
                            {heroBadge && (
                                <div className="inline-flex items-center gap-2 rounded-full bg-primary/20 border border-primary/40 px-3.5 py-1 text-xs font-semibold text-[#2f3035]">
                                    <span className="h-2 w-2 rounded-full bg-primary" />
                                    <span>{heroBadge}</span>
                                </div>
                            )}

                            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#2f3035] leading-[1.15]">
                                {heroTitle}
                            </h1>

                            <p className="text-base sm:text-lg text-[#6f7075] max-w-2xl leading-relaxed">
                                {heroSubtitle}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                {isAuthenticated ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary/90 px-6 py-3 text-sm font-semibold text-[#fdfcfc] transition-colors shadow-sm"
                                    >
                                        <span>{t('Go to Dashboard')}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary/90 px-6 py-3 text-sm font-semibold text-[#fdfcfc] transition-colors shadow-sm"
                                            >
                                                <span>{heroPrimaryBtn}</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        )}
                                        {showPricing && (
                                            <a
                                                href="#pricing"
                                                className="inline-flex items-center gap-2 rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] hover:bg-[#e6e4e6]/40 px-6 py-3 text-sm font-semibold text-[#2f3035] transition-colors"
                                            >
                                                <span>{heroSecondaryBtn}</span>
                                            </a>
                                        )}
                                    </>
                                )}
                            </div>

                            {heroHighlights.length > 0 && (
                                <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-[#6f7075]">
                                    {heroHighlights.map((hl, idx) => (
                                        <span key={idx} className="inline-flex items-center gap-1.5">
                                            <ShieldCheck className="h-4 w-4 text-primary" />
                                            {hl}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Preview Card */}
                        <div className="lg:col-span-5">
                            <div className="rounded-2xl border border-[#e6e4e6] bg-[#e6e4e6]/30 p-4 sm:p-5">
                                <div className="rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] p-5 space-y-4 shadow-sm">
                                    <div className="flex items-center justify-between border-b border-[#e6e4e6] pb-3">
                                        <div>
                                            <span className="text-xs font-medium text-[#6f7075]">
                                                {t('Platform Overview')}
                                            </span>
                                            <h3 className="text-base font-bold text-[#2f3035]">
                                                {appName}
                                            </h3>
                                        </div>
                                        <span className="rounded-full bg-primary/25 border border-primary/40 px-2.5 py-0.5 text-xs font-semibold text-primary">
                                            {heroCardBadge}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-lg border border-[#e6e4e6] bg-[#fdfcfc] p-3">
                                            <span className="text-xs text-[#6f7075]">{t('Active Plans')}</span>
                                            <p className="text-xl font-bold text-[#2f3035] mt-1">
                                                {plans.length > 0 ? plans.length : '3+'}
                                            </p>
                                        </div>
                                        <div className="rounded-lg border border-[#e6e4e6] bg-[#fdfcfc] p-3">
                                            <span className="text-xs text-[#6f7075]">{t('Gateways')}</span>
                                            <p className="text-xl font-bold text-primary mt-1">3</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2 pt-1">
                                        {heroCardItems.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-2.5 rounded-lg bg-[#e6e4e6]/35 px-3 py-2 text-xs font-medium text-[#2f3035]"
                                            >
                                                <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                                                <span>{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Features Section */}
                {showFeatures && (
                    <section id="features" className="py-16 sm:py-20 px-4 sm:px-6 bg-[#e6e4e6]/25 border-b border-[#e6e4e6]">
                        <div className="max-w-6xl mx-auto">
                            <div className="text-center max-w-2xl mx-auto mb-12">
                                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                    {featuresTag}
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-bold text-[#2f3035] mt-2">
                                    {featuresTitle}
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {features.map((feat, idx) => {
                                    const Icon = ICON_MAP[feat.icon] || Layers;
                                    return (
                                        <div
                                            key={idx}
                                            className="rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] p-6 hover:border-primary/40 transition-colors"
                                        >
                                            <div className="h-10 w-10 rounded-lg bg-primary/20 text-primary flex items-center justify-center mb-4">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <h3 className="text-base font-bold text-[#2f3035] mb-1.5">
                                                {feat.title}
                                            </h3>
                                            <p className="text-sm text-[#6f7075] leading-relaxed">
                                                {feat.desc}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                )}

                {/* 4. Pricing Section */}
                {showPricing && (
                    <section id="pricing" className="py-16 sm:py-20 px-4 sm:px-6 border-b border-[#e6e4e6]">
                        <div className="max-w-6xl mx-auto">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                        {pricingTag}
                                    </span>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-[#2f3035] mt-1">
                                        {pricingTitle}
                                    </h2>
                                </div>

                                {plans.length > 0 && (
                                    <div className="inline-flex rounded-xl border border-[#e6e4e6] bg-[#e6e4e6]/40 p-1 self-start sm:self-auto">
                                        <button
                                            type="button"
                                            onClick={() => setBillingCycle('monthly')}
                                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                                billingCycle === 'monthly'
                                                    ? 'bg-[#2f3035] text-[#fdfcfc]'
                                                    : 'text-[#6f7075] hover:text-[#2f3035]'
                                            }`}
                                        >
                                            {t('Monthly')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setBillingCycle('yearly')}
                                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                                billingCycle === 'yearly'
                                                    ? 'bg-[#2f3035] text-[#fdfcfc]'
                                                    : 'text-[#6f7075] hover:text-[#2f3035]'
                                            }`}
                                        >
                                            {t('Yearly')}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {plans.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {plans.map((plan, idx) => {
                                        const price =
                                            billingCycle === 'monthly'
                                                ? Number(plan.package_price_monthly || 0)
                                                : Number(plan.package_price_yearly || 0);
                                        const isHighlighted = idx === 1 || (!plan.free_plan && plans.length === 1);

                                        return (
                                            <div
                                                key={plan.id}
                                                className={`rounded-2xl border p-6 flex flex-col justify-between bg-[#fdfcfc] ${
                                                    isHighlighted
                                                        ? 'border-primary ring-1 ring-primary'
                                                        : 'border-[#e6e4e6]'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-3">
                                                        <h3 className="text-lg font-bold text-[#2f3035]">
                                                            {plan.name}
                                                        </h3>
                                                        {plan.trial && plan.trial_days ? (
                                                            <span className="rounded-full bg-primary/25 border border-primary/40 px-2.5 py-0.5 text-xs font-semibold text-primary">
                                                                {plan.trial_days} {t('Days Trial')}
                                                            </span>
                                                        ) : null}
                                                    </div>

                                                    {plan.description && (
                                                        <p className="text-xs text-[#6f7075] mb-4 leading-relaxed">
                                                            {plan.description}
                                                        </p>
                                                    )}

                                                    <div className="mb-6 pb-5 border-b border-[#e6e4e6]">
                                                        {plan.free_plan || price === 0 ? (
                                                            <div className="text-3xl font-extrabold text-[#2f3035]">
                                                                {t('Free')}
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-baseline gap-1">
                                                                <span className="text-3xl font-extrabold text-[#2f3035]">
                                                                    {currencySymbol}
                                                                    {price}
                                                                </span>
                                                                <span className="text-xs text-[#6f7075]">
                                                                    / {billingCycle === 'monthly' ? t('month') : t('year')}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <ul className="space-y-2.5 text-sm text-[#2f3035] mb-6">
                                                        <li className="flex items-center gap-2.5">
                                                            <Check className="h-4 w-4 text-primary shrink-0" />
                                                            <span>
                                                                {plan.number_of_users === -1
                                                                    ? t('Unlimited Users')
                                                                    : `${plan.number_of_users} ${t('Users')}`}
                                                            </span>
                                                        </li>
                                                        <li className="flex items-center gap-2.5">
                                                            <Check className="h-4 w-4 text-primary shrink-0" />
                                                            <span>
                                                                {plan.storage_limit
                                                                    ? `${plan.storage_limit} MB ${t('Storage')}`
                                                                    : t('Cloud Storage Included')}
                                                            </span>
                                                        </li>
                                                        {plan.max_projects !== undefined && plan.max_projects !== null && (
                                                            <li className="flex items-center gap-2.5">
                                                                <Check className="h-4 w-4 text-primary shrink-0" />
                                                                <span>
                                                                    {plan.max_projects === -1
                                                                        ? t('Unlimited Projects')
                                                                        : `${plan.max_projects} ${t('Projects')}`}
                                                                </span>
                                                            </li>
                                                        )}
                                                        {plan.max_tasks !== undefined && plan.max_tasks !== null && (
                                                            <li className="flex items-center gap-2.5">
                                                                <Check className="h-4 w-4 text-primary shrink-0" />
                                                                <span>
                                                                    {plan.max_tasks === -1
                                                                        ? t('Unlimited Tasks')
                                                                        : `${plan.max_tasks} ${t('Tasks')}`}
                                                                </span>
                                                            </li>
                                                        )}
                                                        {plan.max_clients !== undefined && plan.max_clients !== null && (
                                                            <li className="flex items-center gap-2.5">
                                                                <Check className="h-4 w-4 text-primary shrink-0" />
                                                                <span>
                                                                    {plan.max_clients === -1
                                                                        ? t('Unlimited Clients')
                                                                        : `${plan.max_clients} ${t('Clients')}`}
                                                                </span>
                                                            </li>
                                                        )}
                                                        {plan.max_invoices !== undefined && plan.max_invoices !== null && (
                                                            <li className="flex items-center gap-2.5">
                                                                <Check className="h-4 w-4 text-primary shrink-0" />
                                                                <span>
                                                                    {plan.max_invoices === -1
                                                                        ? t('Unlimited Invoices')
                                                                        : `${plan.max_invoices} ${t('Invoices')}`}
                                                                </span>
                                                            </li>
                                                        )}
                                                        <li className="flex items-center gap-2.5">
                                                            <Check className="h-4 w-4 text-primary shrink-0" />
                                                            <span>{t('Full Role & Permission Access')}</span>
                                                        </li>
                                                    </ul>
                                                </div>

                                                <Link
                                                    href={
                                                        isAuthenticated
                                                            ? route('plans.subscribe', plan.id)
                                                            : canRegister
                                                            ? route('register')
                                                            : route('login')
                                                    }
                                                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                                                        isHighlighted
                                                            ? 'bg-primary hover:bg-primary/90 text-[#fdfcfc]'
                                                            : 'bg-[#2f3035] hover:bg-[#2f3035]/90 text-[#fdfcfc]'
                                                    }`}
                                                >
                                                    <span>
                                                        {isAuthenticated ? t('Choose Plan') : t('Get Started')}
                                                    </span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-[#e6e4e6] bg-[#e6e4e6]/25 p-8 text-center">
                                    <p className="text-sm text-[#6f7075]">
                                        {t('Flexible subscription plans are available once configured by your administrator.')}
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* 5. How It Works */}
                {showSteps && (
                    <section id="how-it-works" className="py-16 sm:py-20 px-4 sm:px-6 bg-[#e6e4e6]/25 border-b border-[#e6e4e6]">
                        <div className="max-w-6xl mx-auto">
                            <div className="text-center max-w-xl mx-auto mb-12">
                                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                    {stepsTag}
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-bold text-[#2f3035] mt-2">
                                    {stepsTitle}
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {steps.map((s, idx) => (
                                    <div
                                        key={idx}
                                        className="rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] p-6"
                                    >
                                        <span className="inline-block text-xs font-bold font-mono text-primary bg-primary/20 border border-primary/40 rounded-md px-2.5 py-1 mb-4">
                                            {s.num}
                                        </span>
                                        <h3 className="text-base font-bold text-[#2f3035] mb-1.5">
                                            {s.title}
                                        </h3>
                                        <p className="text-sm text-[#6f7075] leading-relaxed">
                                            {s.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* 6. Contact Us Section */}
                {showContact && (
                    <section id="contact" className="py-16 sm:py-20 px-4 sm:px-6 border-b border-[#e6e4e6]">
                        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            <div className="lg:col-span-5 space-y-5">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                        {contactTag}
                                    </span>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-[#2f3035] mt-2">
                                        {contactTitle}
                                    </h2>
                                    <p className="text-sm text-[#6f7075] mt-2 leading-relaxed">
                                        {contactSubtitle}
                                    </p>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <div className="flex items-center gap-3 rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] p-4">
                                        <div className="h-9 w-9 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                                            <Mail className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <span className="text-xs text-[#6f7075] block">{t('Email Support')}</span>
                                            <span className="text-sm font-semibold text-[#2f3035]">
                                                {contactEmail}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] p-4">
                                        <div className="h-9 w-9 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                                            <Clock className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <span className="text-xs text-[#6f7075] block">{t('Response Time')}</span>
                                            <span className="text-sm font-semibold text-[#2f3035]">
                                                {contactResponseTime}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-xl border border-[#e6e4e6] bg-[#fdfcfc] p-4">
                                        <div className="h-9 w-9 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                                            <MessageSquare className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <span className="text-xs text-[#6f7075] block">{t('Sales & Onboarding')}</span>
                                            <span className="text-sm font-semibold text-[#2f3035]">
                                                {contactSalesNote}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-7">
                                <form
                                    onSubmit={handleContactSubmit}
                                    className="rounded-2xl border border-[#e6e4e6] bg-[#fdfcfc] p-6 sm:p-8 shadow-sm space-y-4"
                                >
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold text-[#2f3035] block">
                                                {t('Your Name')}
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={contactForm.name}
                                                onChange={(e) =>
                                                    setContactForm((prev) => ({ ...prev, name: e.target.value }))
                                                }
                                                placeholder={t('John Doe')}
                                                className="w-full h-10 rounded-lg border border-[#e6e4e6] bg-[#fdfcfc] px-3 text-sm text-[#2f3035] focus:outline-none focus:border-primary"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold text-[#2f3035] block">
                                                {t('Email Address')}
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                value={contactForm.email}
                                                onChange={(e) =>
                                                    setContactForm((prev) => ({ ...prev, email: e.target.value }))
                                                }
                                                placeholder="you@company.com"
                                                className="w-full h-10 rounded-lg border border-[#e6e4e6] bg-[#fdfcfc] px-3 text-sm text-[#2f3035] focus:outline-none focus:border-primary"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold text-[#2f3035] block">
                                            {t('Subject')}
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={contactForm.subject}
                                            onChange={(e) =>
                                                setContactForm((prev) => ({ ...prev, subject: e.target.value }))
                                            }
                                            placeholder={t('How can we help?')}
                                            className="w-full h-10 rounded-lg border border-[#e6e4e6] bg-[#fdfcfc] px-3 text-sm text-[#2f3035] focus:outline-none focus:border-primary"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold text-[#2f3035] block">
                                            {t('Message')}
                                        </label>
                                        <textarea
                                            rows={4}
                                            required
                                            value={contactForm.message}
                                            onChange={(e) =>
                                                setContactForm((prev) => ({ ...prev, message: e.target.value }))
                                            }
                                            placeholder={t('Write your message here...')}
                                            className="w-full rounded-lg border border-[#e6e4e6] bg-[#fdfcfc] p-3 text-sm text-[#2f3035] focus:outline-none focus:border-primary"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={contactSubmitting}
                                        className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-[#fdfcfc] transition-colors shadow-sm"
                                    >
                                        <Send className="h-4 w-4" />
                                        <span>{contactSubmitting ? t('Sending...') : t('Send Message')}</span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </section>
                )}

                {/* 7. Newsletter Section */}
                {showNewsletter && (
                    <section id="newsletter" className="py-14 px-4 sm:px-6 bg-[#2f3035] text-[#fdfcfc]">
                        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="text-center md:text-start">
                                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                    {newsletterTag}
                                </span>
                                <h2 className="text-2xl font-bold mt-1">{newsletterTitle}</h2>
                                <p className="text-sm text-[#b1b1b1] mt-1">{newsletterSubtitle}</p>
                            </div>

                            <form
                                onSubmit={handleNewsletterSubmit}
                                className="w-full md:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0"
                            >
                                <input
                                    type="email"
                                    required
                                    value={newsletterEmail}
                                    onChange={(e) => setNewsletterEmail(e.target.value)}
                                    placeholder={newsletterPlaceholder}
                                    className="h-11 w-full sm:w-64 rounded-xl border border-white/15 bg-white/10 px-4 text-sm text-[#fdfcfc] placeholder:text-[#b1b1b1] focus:outline-none focus:border-primary"
                                />
                                <button
                                    type="submit"
                                    disabled={newsletterSubmitting}
                                    className="h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-60 px-5 text-sm font-semibold text-[#fdfcfc] transition-colors shrink-0"
                                >
                                    <span>{newsletterSubmitting ? t('Subscribing...') : newsletterBtn}</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            </form>
                        </div>
                    </section>
                )}

                {/* 8. Footer */}
                <footer className="bg-[#fdfcfc] border-t border-[#e6e4e6] py-8 px-4 sm:px-6">
                    <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6f7075]">
                        <span>{footerText}</span>
                        <div className="flex flex-wrap items-center gap-5">
                            {headerMenus.map((menu, idx) => (
                                <a key={idx} href={menu.href || '#'} className="hover:text-[#2f3035]">
                                    {menu.label}
                                </a>
                            ))}
                            <Link href={route('login')} className="hover:text-[#2f3035]">
                                {headerLoginText}
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>

            <CookieConsent settings={adminAllSetting || {}} />
        </>
    );
}

export default function Welcome(props: WelcomeProps) {
    return (
        <BrandProvider>
            <LandingContent {...props} />
        </BrandProvider>
    );
}
