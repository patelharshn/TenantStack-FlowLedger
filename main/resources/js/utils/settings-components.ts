import { lazy } from 'react';

// Core settings components
const coreComponents = {
  'brand-settings': lazy(() => import('@/pages/settings/components/brand-settings')),
  'system-settings': lazy(() => import('@/pages/settings/components/system-settings')),
  'currency-settings': lazy(() => import('@/pages/settings/components/currency-settings')),
  'invoice-settings': lazy(() => import('@/pages/settings/components/invoice-settings')),
  'seo-settings': lazy(() => import('@/pages/settings/components/seo-settings')),
  'storage-settings': lazy(() => import('@/pages/settings/components/storage-settings')),
  'email-settings': lazy(() => import('@/pages/settings/components/email-settings')),
  'bank-transfer-settings': lazy(() => import('@/pages/settings/components/bank-transfer-settings')),
  'cookie-settings': lazy(() => import('@/pages/settings/components/cookie-settings')),
  'landing-page-settings': lazy(() => import('@/pages/settings/components/landing-page-settings')),
  'cache-settings': lazy(() => import('@/pages/settings/components/cache-settings')),
  'stripe-settings': lazy(() => import('@/pages/settings/components/stripe-settings')),
  'paypal-settings': lazy(() => import('@/pages/settings/components/paypal-settings')),
  'email-notification-settings': lazy(() => import('@/pages/settings/components/email-notification-settings')),
};

// Settings components registry
export const getSettingsComponent = (componentName: string) => {
  return coreComponents[componentName as keyof typeof coreComponents] || null;
};
