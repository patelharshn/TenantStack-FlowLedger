import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SettingsSection, SettingsCard, SettingsRow } from '@/components/ui/settings-section';
import { toast } from 'sonner';
import { HardDrive, Trash2, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { router } from '@inertiajs/react';

interface CacheSettingsProps {
  cacheSize?: string;
  auth?: any;
}

export default function CacheSettings({ cacheSize = '0.00', auth }: CacheSettingsProps) {
  const { t } = useTranslation();
  const [isClearing, setIsClearing] = useState(false);
  const canEdit = auth?.user?.permissions?.includes('clear-cache');
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Handle cache clear
  const handleClearCache = () => {
    setIsClearing(true);
    
    router.post(route('settings.cache.clear'), {}, {
      preserveScroll: true,
      onSuccess: (page) => {
        const successMessage = (page.props.flash as any)?.success;
        const errorMessage = (page.props.flash as any)?.error;
        
        if (successMessage) {
          toast.success(successMessage);
        } else if (errorMessage) {
          toast.error(errorMessage);
        }
      },
      onError: (errors) => {
        const errorMessage = errors.error || Object.values(errors).join(', ') || t('Failed to clear cache');
        toast.error(errorMessage);
      },
      onFinish: () => {
        setIsClearing(false);
      }
    });
  };

  // Handle site optimization
  const handleOptimizeSite = () => {
    setIsOptimizing(true);
    
    router.post(route('settings.optimize'), {}, {
      preserveScroll: true,
      onSuccess: (page) => {
        const successMessage = (page.props.flash as any)?.success;
        const errorMessage = (page.props.flash as any)?.error;
        
        if (successMessage) {
          toast.success(successMessage);
        } else if (errorMessage) {
          toast.error(errorMessage);
        }
      },
      onError: (errors) => {
        const errorMessage = errors.error || Object.values(errors).join(', ') || t('Failed to optimize site');
        toast.error(errorMessage);
      },
      onFinish: () => {
        setIsOptimizing(false);
      }
    });
  };

  return (
    <SettingsSection
      icon={HardDrive}
      title={t('Cache Settings')}
      description={t('Manage application cache to improve performance')}
    >
      <div className="rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        {t("This is a page meant for more advanced users, simply ignore it if you don't understand what cache is.")}
      </div>

      <SettingsRow
        title={t('Current Cache Size')}
        description={`${cacheSize} MB ${t('of cached data')}`}
      >
        {canEdit && (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button onClick={handleClearCache} disabled={isClearing} variant="destructive" size="sm">
              <Trash2 />
              {isClearing ? t('Clearing...') : t('Clear Cache')}
            </Button>
            <Button onClick={handleOptimizeSite} disabled={isOptimizing} size="sm">
              <Zap />
              {isOptimizing ? t('Optimizing...') : t('Optimize Site')}
            </Button>
          </div>
        )}
      </SettingsRow>

      <SettingsCard title={`${t('Clearing cache will remove')}:`}>
        <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          {[t('Application cache'), t('Route cache'), t('View cache'), t('Configuration cache')].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {item}
            </li>
          ))}
        </ul>
      </SettingsCard>
    </SettingsSection>
  );
}
