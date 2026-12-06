import { Fragment } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronRight, ChevronLeft, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export interface BreadcrumbEntry {
    label: string;
    url?: string;
}

interface PageBreadcrumbProps {
    items?: BreadcrumbEntry[];
    homeUrl: string;
    className?: string;
}

/**
 * Header breadcrumb. Full "chip" trail on tablets and up, and a compact
 * "back to parent / current page" version on phones. RTL-safe.
 */
export function PageBreadcrumb({ items = [], homeUrl, className }: PageBreadcrumbProps) {
    const { t } = useTranslation();
    const current = items[items.length - 1];
    const parent = items.length > 1 ? items[items.length - 2] : undefined;
    const backTarget = parent?.url ?? homeUrl;
    const backLabel = parent?.label ?? t('Dashboard');

    const chip =
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors';

    return (
        <nav aria-label="breadcrumb" className={cn('min-w-0', className)}>
            {/* Phones: back link + current page */}
            <div className="flex min-w-0 items-center gap-1.5 sm:hidden">
                <Link
                    href={backTarget}
                    className="inline-flex max-w-[40vw] items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                    <ChevronLeft className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
                    <span className="truncate">{backLabel}</span>
                </Link>
                {current && (
                    <span className="truncate text-sm font-semibold text-foreground" aria-current="page">
                        {current.label}
                    </span>
                )}
            </div>

            {/* Tablet / desktop: full trail */}
            <ol className="hidden min-w-0 flex-wrap items-center gap-1 sm:flex">
                <li>
                    <Link
                        href={homeUrl}
                        aria-label={t('Dashboard')}
                        className={cn(chip, 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary')}
                    >
                        <Home className="h-3.5 w-3.5" />
                    </Link>
                </li>
                {items.map((crumb, index) => {
                    const isLast = index === items.length - 1;
                    return (
                        <Fragment key={`${crumb.label}-${index}`}>
                            <li aria-hidden="true" className="text-muted-foreground/60">
                                <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                            </li>
                            <li className="min-w-0">
                                {crumb.url && !isLast ? (
                                    <Link
                                        href={crumb.url}
                                        className={cn(chip, 'text-muted-foreground hover:bg-primary/10 hover:text-primary')}
                                    >
                                        <span className="max-w-[10rem] truncate">{crumb.label}</span>
                                    </Link>
                                ) : (
                                    <span
                                        aria-current={isLast ? 'page' : undefined}
                                        className={cn(chip, 'bg-primary/10 text-primary')}
                                    >
                                        <span className="max-w-[14rem] truncate">{crumb.label}</span>
                                    </span>
                                )}
                            </li>
                        </Fragment>
                    );
                })}
            </ol>
        </nav>
    );
}
