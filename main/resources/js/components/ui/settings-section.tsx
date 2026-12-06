import * as React from 'react';
import { Save, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

/**
 * Shared building blocks for every settings panel.
 * Change the look of settings once here and all panels follow.
 * All spacing uses logical properties (ms/me/ps/pe/start/end) so RTL works without overrides.
 */

interface SettingsSectionProps {
  icon?: React.ElementType;
  title: string;
  description?: string;
  /** Show the sticky save bar (pass the user's edit permission). */
  canEdit?: boolean;
  onSave?: () => void;
  saving?: boolean;
  saveLabel?: string;
  /** Extra buttons rendered in the header (e.g. "Download data"). */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function SettingsSection({
  icon: Icon,
  title,
  description,
  canEdit = false,
  onSave,
  saving = false,
  saveLabel,
  actions,
  children,
  className,
}: SettingsSectionProps) {
  const { t } = useTranslation();
  const showSave = canEdit && !!onSave;

  return (
    <section className={cn('space-y-6', className)}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          {Icon && (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
              <Icon className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>

      <div className="space-y-6">{children}</div>

      {showSave && (
        <div className="flex justify-end pt-2">
          <Button onClick={onSave} disabled={saving} className="w-full sm:w-auto">
            {saving ? <Loader2 className="animate-spin" /> : <Save />}
            {saving ? t('Saving...') : saveLabel || t('Save Changes')}
          </Button>
        </div>
      )}
    </section>
  );
}

interface SettingsCardProps {
  title?: string;
  description?: string;
  icon?: React.ElementType;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** A titled group of related fields inside a section. */
export function SettingsCard({ title, description, icon: Icon, action, children, className }: SettingsCardProps) {
  return (
    <div className={cn('rounded-xl border bg-card text-card-foreground shadow-sm', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />}
            <div className="min-w-0">
              {title && <h3 className="text-sm font-semibold text-foreground">{title}</h3>}
              {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

interface SettingsRowProps {
  title: string;
  description?: string;
  htmlFor?: string;
  /** The control (Switch, Select, button…) shown at the end of the row. */
  children: React.ReactNode;
  className?: string;
}

/** Label + helper text on one side, control on the other. Stacks on small screens. */
export function SettingsRow({ title, description, htmlFor, children, className }: SettingsRowProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6',
        className
      )}
    >
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
          {title}
        </label>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
