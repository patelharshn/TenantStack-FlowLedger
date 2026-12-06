import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface BillingToggleProps {
    value: 'monthly' | 'yearly';
    onChange: (value: 'monthly' | 'yearly') => void;
    /** Yearly saving in percent, shown as a badge when > 0. */
    savePercent?: number;
}

/** Monthly / Yearly segmented switch. */
export function BillingToggle({ value, onChange, savePercent = 0 }: BillingToggleProps) {
    const { t } = useTranslation();
    return (
        <div className="inline-grid grid-cols-2 gap-1 rounded-xl border bg-muted/60 p-1">
            {(['monthly', 'yearly'] as const).map((period) => (
                <button
                    key={period}
                    type="button"
                    onClick={() => onChange(period)}
                    className={cn(
                        'flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all',
                        value === period
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                    )}
                >
                    {period === 'monthly' ? t('Monthly') : t('Yearly')}
                    {period === 'yearly' && savePercent > 0 && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            {t('Save')} {savePercent}%
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
}
