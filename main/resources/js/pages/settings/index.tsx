import { useState, useEffect, Suspense } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { SettingsNav, SettingsNavItem } from '@/components/ui/settings-nav';
import { allSettingsItems } from '@/utils/settings';
import { getSettingsComponent } from '@/utils/settings-components';

export default function Settings() {
  const { t } = useTranslation();
  const { auth, globalSettings = {}, emailProviders = {}, cacheSize = '0.00' } = usePage().props as any;

  const items = allSettingsItems();

  // Group menu entries so the sidebar is scannable.
  const groupOf = (component: string): string => {
    if (['brand-settings', 'system-settings', 'currency-settings', 'invoice-settings', 'landing-page-settings'].includes(component)) return t('General');
    if (['email-settings', 'email-notification-settings'].includes(component)) return t('Communication');
    if (['bank-transfer-settings', 'stripe-settings', 'paypal-settings'].includes(component)) return t('Payments');
    if (['seo-settings', 'cookie-settings'].includes(component)) return t('Privacy & SEO');
    return t('Maintenance');
  };

  const navItems: SettingsNavItem[] = items.map((item) => ({
    id: item.href.replace('#', ''),
    title: item.title,
    icon: item.icon,
    group: groupOf(item.component),
  }));

  // Order groups consistently while keeping each item's own order.
  const groupOrder = [t('General'), t('Communication'), t('Payments'), t('Privacy & SEO'), t('Maintenance')];
  navItems.sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));

  const initial = () => {
    const hash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
    return navItems.some((i) => i.id === hash) ? hash : navItems[0]?.id || '';
  };
  const [activeSection, setActiveSection] = useState(initial);

  const select = (id: string) => {
    setActiveSection(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (navItems.some((i) => i.id === hash)) setActiveSection(hash);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const activeItem = items.find((item) => item.href.replace('#', '') === activeSection);
  const Component = activeItem ? getSettingsComponent(activeItem.component) : null;

  return (
    <AuthenticatedLayout breadcrumbs={[{ label: t('Settings') }]} pageTitle={t('Settings')}>
      <Head title={t('Settings')} />

      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <SettingsNav items={navItems} active={activeSection} onSelect={select} />
        </aside>

        <div className="min-w-0">
          <Suspense
            fallback={
              <div className="space-y-4">
                <Skeleton className="h-11 w-64" />
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
              </div>
            }
          >
            {Component && (
              <Component
                key={activeSection}
                userSettings={globalSettings}
                auth={auth}
                emailProviders={emailProviders}
                cacheSize={cacheSize}
              />
            )}
          </Suspense>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
