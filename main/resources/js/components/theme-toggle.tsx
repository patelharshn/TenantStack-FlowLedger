import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useBrand } from '@/contexts/brand-context';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Mode = 'light' | 'dark' | 'system';

/** Header light / dark / system switch with an animated icon. */
export function ThemeToggle({ className }: { className?: string }) {
    const { t } = useTranslation();
    const { settings } = useBrand();
    const mode = (settings.themeMode as Mode) || 'light';

    const change = (next: Mode) => {
        router.post(route('user.theme-mode'), { theme_mode: next }, { preserveScroll: true, preserveState: true });
    };

    const options: { value: Mode; label: string; icon: typeof Sun }[] = [
        { value: 'light', label: t('Light'), icon: Sun },
        { value: 'dark', label: t('Dark'), icon: Moon },
        { value: 'system', label: t('System'), icon: Monitor },
    ];

    // Each icon is stacked; only the active one is visible (rotate + scale + fade).
    const iconClass = (active: boolean, hidden: string) =>
        cn(
            'absolute h-[1.15rem] w-[1.15rem] transition-all duration-500 ease-out',
            active ? 'rotate-0 scale-100 opacity-100' : `${hidden} scale-0 opacity-0`
        );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('Toggle theme')}
                    className={cn(
                        'relative h-8 w-8 overflow-hidden rounded-full border bg-background shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary',
                        className
                    )}
                >
                    <Sun className={iconClass(mode === 'light', '-rotate-90')} />
                    <Moon className={iconClass(mode === 'dark', 'rotate-90')} />
                    <Monitor className={iconClass(mode === 'system', 'rotate-90')} />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[9rem]">
                {options.map(({ value, label, icon: Icon }) => (
                    <DropdownMenuItem
                        key={value}
                        onClick={() => change(value)}
                        className={cn('gap-2', mode === value && 'bg-primary/10 font-semibold text-primary')}
                    >
                        <Icon className="h-4 w-4" />
                        <span className="flex-1">{label}</span>
                        {mode === value && <Check className="h-4 w-4" />}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
