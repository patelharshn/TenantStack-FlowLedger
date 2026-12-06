import * as React from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

export interface SettingsNavItem {
  id: string;
  title: string;
  icon: React.ElementType;
  group: string;
}

interface SettingsNavProps {
  items: SettingsNavItem[];
  active: string;
  onSelect: (id: string) => void;
  className?: string;
}

/**
 * Settings navigation: grouped + searchable sidebar on desktop,
 * horizontally scrollable pills on mobile. RTL-safe (logical properties only).
 */
export function SettingsNav({ items, active, onSelect, className }: SettingsNavProps) {
  const { t } = useTranslation();
  const [query, setQuery] = React.useState('');

  const filtered = items.filter((i) => i.title.toLowerCase().includes(query.trim().toLowerCase()));
  const groups = filtered.reduce<Record<string, SettingsNavItem[]>>((acc, item) => {
    (acc[item.group] ||= []).push(item);
    return acc;
  }, {});

  // Keep the active pill visible on mobile.
  const activeRef = React.useRef<HTMLButtonElement | null>(null);
  React.useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);

  return (
    <div className={className}>
      {/* Mobile / tablet: pills */}
      <nav
        aria-label={t('Settings')}
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              ref={isActive ? activeRef : undefined}
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.title}
            </button>
          );
        })}
      </nav>

      {/* Desktop: grouped sidebar */}
      <div className="hidden rounded-xl border bg-card p-3 shadow-sm lg:block">
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search settings...')}
            className="h-9 ps-9"
          />
        </div>
        <nav aria-label={t('Settings')} className="max-h-[calc(100vh-14rem)] space-y-4 overflow-y-auto pe-1">
          {Object.entries(groups).map(([group, groupItems]) => (
            <div key={group}>
              <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                {group}
              </p>
              <ul className="space-y-0.5">
                {groupItems.map((item) => {
                  const isActive = item.id === active;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => onSelect(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm transition-colors',
                          isActive
                            ? 'bg-primary/10 font-semibold text-primary'
                            : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
                        )}
                      >
                        {isActive && (
                          <span className="absolute inset-y-1.5 start-0 w-1 rounded-full bg-primary" />
                        )}
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">{t('No settings found')}</p>
          )}
        </nav>
      </div>
    </div>
  );
}
