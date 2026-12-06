import { SettingsSection } from '@/components/ui/settings-section';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus, Save, Trash2, LayoutTemplate } from 'lucide-react';

export interface HeaderMenuItem {
  label: string;
  href: string;
}

export interface FeatureItem {
  icon: string;
  title: string;
  desc: string;
}

export interface StepItem {
  num: string;
  title: string;
  desc: string;
}

export interface LandingPageFormState {
  lp_header_show_nav: boolean;
  lp_header_login_text: string;
  lp_header_cta_text: string;
  lp_header_menus: HeaderMenuItem[];
  lp_hero_badge: string;
  lp_hero_title: string;
  lp_hero_subtitle: string;
  lp_hero_primary_btn: string;
  lp_hero_secondary_btn: string;
  lp_hero_highlights: string[];
  lp_hero_card_badge: string;
  lp_hero_card_items: string[];
  lp_features_enabled: boolean;
  lp_features_tag: string;
  lp_features_title: string;
  lp_features_items: FeatureItem[];
  lp_pricing_enabled: boolean;
  lp_pricing_tag: string;
  lp_pricing_title: string;
  lp_steps_enabled: boolean;
  lp_steps_tag: string;
  lp_steps_title: string;
  lp_steps_items: StepItem[];
  lp_contact_enabled: boolean;
  lp_contact_tag: string;
  lp_contact_title: string;
  lp_contact_subtitle: string;
  lp_contact_email: string;
  lp_contact_response_time: string;
  lp_contact_sales_note: string;
  lp_newsletter_enabled: boolean;
  lp_newsletter_tag: string;
  lp_newsletter_title: string;
  lp_newsletter_subtitle: string;
  lp_newsletter_placeholder: string;
  lp_newsletter_btn: string;
}

interface LandingPageSettingsProps {
  userSettings?: Record<string, string>;
  auth?: any;
  onFormChange?: (state: LandingPageFormState) => void;
}

export function parseJsonArray<T>(raw: unknown, fallback: T[]): T[] {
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

export const DEFAULT_HEADER_MENUS: HeaderMenuItem[] = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact Us', href: '#contact' },
];

const DEFAULT_HIGHLIGHTS = [
  'Role-Based Security',
  'Stripe, PayPal & Bank Transfer',
  'Unlimited Staff Management',
];

const DEFAULT_CARD_ITEMS = [
  'Super Admin & Company Dashboards',
  'Automated Invoices & Coupon Engine',
  'Custom Brand & Theme Controls',
];

const DEFAULT_FEATURES: FeatureItem[] = [
  { icon: 'layers', title: 'Multi-Tenant Workspaces', desc: 'Isolated tenant accounts with dedicated dashboards, team members, and settings.' },
  { icon: 'lock', title: 'Roles & Permissions', desc: 'Granular role-based access control, user impersonation, and login history tracking.' },
  { icon: 'credit-card', title: 'SaaS Subscriptions & Billing', desc: 'Built-in plans, discount coupons, invoices, Stripe, PayPal, and bank transfer approvals.' },
  { icon: 'folder', title: 'Media Library', desc: 'Centralized file and asset manager with directory organization and storage limits.' },
  { icon: 'mail', title: 'Email Templates & Alerts', desc: 'Multi-language email templates and configurable notification triggers out of the box.' },
  { icon: 'globe', title: 'Multi-Language & RTL', desc: 'Built-in translation manager and full Left-to-Right / Right-to-Left layout support.' },
];

const DEFAULT_STEPS: StepItem[] = [
  { num: '01', title: 'Create Your Account', desc: 'Register your company workspace in seconds and start with a free or trial plan.' },
  { num: '02', title: 'Invite Your Team', desc: 'Assign roles, permissions, and manage staff access from one clean dashboard.' },
  { num: '03', title: 'Scale With Confidence', desc: 'Upgrade plans anytime, track orders, and customize your brand appearance.' },
];

const isTruthy = (val: unknown, fallback = true) => {
  if (val === undefined || val === null || val === '') return fallback;
  return val === true || val === '1' || val === 1 || val === 'true';
};

export function buildLandingFormState(src: Record<string, any> = {}): LandingPageFormState {
  return {
    lp_header_show_nav: isTruthy(src.lp_header_show_nav, true),
    lp_header_login_text: src.lp_header_login_text || 'Log in',
    lp_header_cta_text: src.lp_header_cta_text || 'Get Started',
    lp_header_menus: parseJsonArray<HeaderMenuItem>(src.lp_header_menus, DEFAULT_HEADER_MENUS),

    lp_hero_badge: src.lp_hero_badge || 'Multi-Tenant SaaS Platform',
    lp_hero_title: src.lp_hero_title || 'Manage your tenants, teams, and subscriptions in one place.',
    lp_hero_subtitle: src.lp_hero_subtitle || 'Launch and scale your SaaS business with built-in tenant isolation, role-based permissions, flexible billing plans, and real-time analytics.',
    lp_hero_primary_btn: src.lp_hero_primary_btn || 'Start Free Trial',
    lp_hero_secondary_btn: src.lp_hero_secondary_btn || 'View Pricing',
    lp_hero_highlights: parseJsonArray<string>(src.lp_hero_highlights, DEFAULT_HIGHLIGHTS),
    lp_hero_card_badge: src.lp_hero_card_badge || 'Live Ready',
    lp_hero_card_items: parseJsonArray<string>(src.lp_hero_card_items, DEFAULT_CARD_ITEMS),

    lp_features_enabled: isTruthy(src.lp_features_enabled, true),
    lp_features_tag: src.lp_features_tag || 'Features',
    lp_features_title: src.lp_features_title || 'Everything you need to run a multi-tenant business',
    lp_features_items: parseJsonArray<FeatureItem>(src.lp_features_items, DEFAULT_FEATURES),

    lp_pricing_enabled: isTruthy(src.lp_pricing_enabled, true),
    lp_pricing_tag: src.lp_pricing_tag || 'Pricing Plans',
    lp_pricing_title: src.lp_pricing_title || 'Simple, transparent pricing',

    lp_steps_enabled: isTruthy(src.lp_steps_enabled, true),
    lp_steps_tag: src.lp_steps_tag || 'How It Works',
    lp_steps_title: src.lp_steps_title || 'Up and running in minutes',
    lp_steps_items: parseJsonArray<StepItem>(src.lp_steps_items, DEFAULT_STEPS),

    lp_contact_enabled: isTruthy(src.lp_contact_enabled, true),
    lp_contact_tag: src.lp_contact_tag || 'Contact Us',
    lp_contact_title: src.lp_contact_title || 'Have questions? Get in touch.',
    lp_contact_subtitle: src.lp_contact_subtitle || 'Reach out to our team for custom plans, onboarding assistance, or technical questions.',
    lp_contact_email: src.lp_contact_email || 'support@example.com',
    lp_contact_response_time: src.lp_contact_response_time || 'Within 24 business hours',
    lp_contact_sales_note: src.lp_contact_sales_note || 'Dedicated workspace setup help',

    lp_newsletter_enabled: isTruthy(src.lp_newsletter_enabled, true),
    lp_newsletter_tag: src.lp_newsletter_tag || 'Newsletter',
    lp_newsletter_title: src.lp_newsletter_title || 'Stay updated with product releases',
    lp_newsletter_subtitle: src.lp_newsletter_subtitle || 'Get occasional updates on new features, tips, and platform improvements.',
    lp_newsletter_placeholder: src.lp_newsletter_placeholder || 'Enter your email',
    lp_newsletter_btn: src.lp_newsletter_btn || 'Subscribe',
  };
}

export default function LandingPageSettings({ userSettings = {}, auth, onFormChange }: LandingPageSettingsProps) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'hero' | 'features' | 'pricing' | 'contact' | 'newsletter'>('hero');
  const canEdit = auth?.user?.roles?.includes('superadmin');

  const [form, setForm] = useState<LandingPageFormState>(() => buildLandingFormState(userSettings));

  useEffect(() => {
    const next = buildLandingFormState(userSettings);
    setForm(next);
  }, [userSettings]);

  const updateForm = (updater: (prev: LandingPageFormState) => LandingPageFormState) => {
    setForm((prev) => {
      const next = updater(prev);
      onFormChange?.(next);
      return next;
    });
  };

  const saveSettings = () => {
    setIsLoading(true);
    router.post(
      route('settings.landing-page.update'),
      { settings: form as any },
      {
        preserveScroll: true,
        onSuccess: (page) => {
          setIsLoading(false);
          const successMessage = (page.props.flash as any)?.success;
          const errorMessage = (page.props.flash as any)?.error;
          if (successMessage) {
            toast.success(successMessage);
          } else if (errorMessage) {
            toast.error(errorMessage);
          }
        },
        onError: (errors) => {
          setIsLoading(false);
          const msg = errors.error || Object.values(errors).join(', ') || t('Failed to save landing page settings');
          toast.error(msg);
        },
      }
    );
  };

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: 'hero', label: t('Header & Hero') },
    { id: 'features', label: t('Features') },
    { id: 'pricing', label: t('Pricing & Steps') },
    { id: 'contact', label: t('Contact Us') },
    { id: 'newsletter', label: t('Newsletter') },
  ];

  return (
    <SettingsSection
      icon={LayoutTemplate}
      title={t('Landing Page Settings')}
      description={t('Customize every section and header menu of your public landing page')}
      canEdit={canEdit}
      onSave={saveSettings}
      saving={isLoading}
    >

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={activeTab === tab.id ? 'default' : 'outline'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Header & Hero Tab */}
      {activeTab === 'hero' && (
        <div className="space-y-6">
          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold">{t('Header Navigation')}</h4>
                <p className="text-xs text-muted-foreground">
                  {t('Add custom menu links (URL or #section). Overflowing items automatically group under More.')}
                </p>
              </div>
              <Switch
                checked={form.lp_header_show_nav}
                onCheckedChange={(checked) => updateForm((p) => ({ ...p, lp_header_show_nav: checked }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{t('Login Button Text')}</Label>
                <Input
                  value={form.lp_header_login_text}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_header_login_text: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t('Header CTA Text')}</Label>
                <Input
                  value={form.lp_header_cta_text}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_header_cta_text: e.target.value }))}
                />
              </div>
            </div>

            {/* Dynamic Header Menus */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <Label>{t('Navigation Menu Items')}</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    updateForm((p) => ({
                      ...p,
                      lp_header_menus: [...p.lp_header_menus, { label: 'New Link', href: '#features' }],
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5 me-1.5" />
                  {t('Add Menu')}
                </Button>
              </div>

              <div className="space-y-2">
                {form.lp_header_menus.map((menu, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-5">
                      <Input
                        value={menu.label}
                        placeholder={t('Menu Label (e.g. Features)')}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateForm((p) => {
                            const next = [...p.lp_header_menus];
                            next[idx] = { ...next[idx], label: val };
                            return { ...p, lp_header_menus: next };
                          });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <Input
                        value={menu.href}
                        placeholder={t('URL or #anchor (e.g. #pricing or https://...)')}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateForm((p) => {
                            const next = [...p.lp_header_menus];
                            next[idx] = { ...next[idx], href: val };
                            return { ...p, lp_header_menus: next };
                          });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive h-9 w-9 p-0"
                        onClick={() =>
                          updateForm((p) => ({
                            ...p,
                            lp_header_menus: p.lp_header_menus.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4 space-y-4">
            <h4 className="text-sm font-semibold">{t('Hero Section')}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{t('Hero Badge')}</Label>
                <Input
                  value={form.lp_hero_badge}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_hero_badge: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t('Preview Card Badge')}</Label>
                <Input
                  value={form.lp_hero_card_badge}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_hero_card_badge: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>{t('Hero Title')}</Label>
              <Input
                value={form.lp_hero_title}
                onChange={(e) => updateForm((p) => ({ ...p, lp_hero_title: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t('Hero Subtitle')}</Label>
              <Textarea
                rows={3}
                value={form.lp_hero_subtitle}
                onChange={(e) => updateForm((p) => ({ ...p, lp_hero_subtitle: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{t('Primary Button Text')}</Label>
                <Input
                  value={form.lp_hero_primary_btn}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_hero_primary_btn: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t('Secondary Button Text')}</Label>
                <Input
                  value={form.lp_hero_secondary_btn}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_hero_secondary_btn: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label>{t('Hero Highlights (3 items)')}</Label>
                {form.lp_hero_highlights.map((val, idx) => (
                  <Input
                    key={idx}
                    value={val}
                    onChange={(e) => {
                      const valStr = e.target.value;
                      updateForm((p) => {
                        const next = [...p.lp_hero_highlights];
                        next[idx] = valStr;
                        return { ...p, lp_hero_highlights: next };
                      });
                    }}
                  />
                ))}
              </div>
              <div className="space-y-2">
                <Label>{t('Preview Card Checklist (3 items)')}</Label>
                {form.lp_hero_card_items.map((val, idx) => (
                  <Input
                    key={idx}
                    value={val}
                    onChange={(e) => {
                      const valStr = e.target.value;
                      updateForm((p) => {
                        const next = [...p.lp_hero_card_items];
                        next[idx] = valStr;
                        return { ...p, lp_hero_card_items: next };
                      });
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Tab */}
      {activeTab === 'features' && (
        <div className="space-y-6">
          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold">{t('Features Section')}</h4>
                <p className="text-xs text-muted-foreground">{t('Show or hide features and customize cards')}</p>
              </div>
              <Switch
                checked={form.lp_features_enabled}
                onCheckedChange={(checked) => updateForm((p) => ({ ...p, lp_features_enabled: checked }))}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{t('Section Tag')}</Label>
                <Input
                  value={form.lp_features_tag}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_features_tag: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t('Section Heading')}</Label>
                <Input
                  value={form.lp_features_title}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_features_title: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">{t('Feature Cards')}</h4>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  updateForm((p) => ({
                    ...p,
                    lp_features_items: [
                      ...p.lp_features_items,
                      { icon: 'layers', title: 'New Feature', desc: 'Feature description' },
                    ],
                  }))
                }
              >
                <Plus className="h-4 w-4 me-1.5" />
                {t('Add Feature')}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {form.lp_features_items.map((item, idx) => (
                <div key={idx} className="rounded-lg border p-4 space-y-3 bg-card">
                  <div className="flex items-center justify-between gap-2">
                    <Select
                      value={item.icon}
                      onValueChange={(val) => {
                        updateForm((p) => {
                          const next = [...p.lp_features_items];
                          next[idx] = { ...next[idx], icon: val };
                          return { ...p, lp_features_items: next };
                        });
                      }}
                    >
                      <SelectTrigger className="h-9 w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="layers">Layers</SelectItem>
                        <SelectItem value="lock">Lock</SelectItem>
                        <SelectItem value="credit-card">Credit Card</SelectItem>
                        <SelectItem value="folder">Folder</SelectItem>
                        <SelectItem value="mail">Mail</SelectItem>
                        <SelectItem value="globe">Globe</SelectItem>
                        <SelectItem value="shield">Shield</SelectItem>
                        <SelectItem value="users">Users</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive h-8 w-8 p-0"
                      onClick={() =>
                        updateForm((p) => ({
                          ...p,
                          lp_features_items: p.lp_features_items.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Input
                    value={item.title}
                    placeholder={t('Feature Title')}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateForm((p) => {
                        const next = [...p.lp_features_items];
                        next[idx] = { ...next[idx], title: val };
                        return { ...p, lp_features_items: next };
                      });
                    }}
                  />
                  <Textarea
                    rows={2}
                    value={item.desc}
                    placeholder={t('Feature Description')}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateForm((p) => {
                        const next = [...p.lp_features_items];
                        next[idx] = { ...next[idx], desc: val };
                        return { ...p, lp_features_items: next };
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pricing & Steps Tab */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold">{t('Pricing Section')}</h4>
                <p className="text-xs text-muted-foreground">{t('Plans are loaded dynamically from your Plans module')}</p>
              </div>
              <Switch
                checked={form.lp_pricing_enabled}
                onCheckedChange={(checked) => updateForm((p) => ({ ...p, lp_pricing_enabled: checked }))}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{t('Pricing Tag')}</Label>
                <Input
                  value={form.lp_pricing_tag}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_pricing_tag: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t('Pricing Heading')}</Label>
                <Input
                  value={form.lp_pricing_title}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_pricing_title: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold">{t('How It Works Section')}</h4>
                <p className="text-xs text-muted-foreground">{t('Customize the onboarding steps shown on the landing page')}</p>
              </div>
              <Switch
                checked={form.lp_steps_enabled}
                onCheckedChange={(checked) => updateForm((p) => ({ ...p, lp_steps_enabled: checked }))}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{t('Steps Tag')}</Label>
                <Input
                  value={form.lp_steps_tag}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_steps_tag: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t('Steps Heading')}</Label>
                <Input
                  value={form.lp_steps_title}
                  onChange={(e) => updateForm((p) => ({ ...p, lp_steps_title: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {form.lp_steps_items.map((step, idx) => (
                <div key={idx} className="rounded-lg border p-3.5 space-y-2.5">
                  <Input
                    value={step.num}
                    className="w-20 font-mono"
                    onChange={(e) => {
                      const val = e.target.value;
                      updateForm((p) => {
                        const next = [...p.lp_steps_items];
                        next[idx] = { ...next[idx], num: val };
                        return { ...p, lp_steps_items: next };
                      });
                    }}
                  />
                  <Input
                    value={step.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateForm((p) => {
                        const next = [...p.lp_steps_items];
                        next[idx] = { ...next[idx], title: val };
                        return { ...p, lp_steps_items: next };
                      });
                    }}
                  />
                  <Textarea
                    rows={3}
                    value={step.desc}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateForm((p) => {
                        const next = [...p.lp_steps_items];
                        next[idx] = { ...next[idx], desc: val };
                        return { ...p, lp_steps_items: next };
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Contact Us Tab */}
      {activeTab === 'contact' && (
        <div className="rounded-lg border p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold">{t('Contact Us Section')}</h4>
              <p className="text-xs text-muted-foreground">{t('Manage contact details and section copy')}</p>
            </div>
            <Switch
              checked={form.lp_contact_enabled}
              onCheckedChange={(checked) => updateForm((p) => ({ ...p, lp_contact_enabled: checked }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>{t('Section Tag')}</Label>
              <Input
                value={form.lp_contact_tag}
                onChange={(e) => updateForm((p) => ({ ...p, lp_contact_tag: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('Section Heading')}</Label>
              <Input
                value={form.lp_contact_title}
                onChange={(e) => updateForm((p) => ({ ...p, lp_contact_title: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>{t('Section Subtitle')}</Label>
            <Textarea
              rows={2}
              value={form.lp_contact_subtitle}
              onChange={(e) => updateForm((p) => ({ ...p, lp_contact_subtitle: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>{t('Support Email')}</Label>
              <Input
                value={form.lp_contact_email}
                onChange={(e) => updateForm((p) => ({ ...p, lp_contact_email: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('Response Time')}</Label>
              <Input
                value={form.lp_contact_response_time}
                onChange={(e) => updateForm((p) => ({ ...p, lp_contact_response_time: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('Sales & Onboarding Note')}</Label>
              <Input
                value={form.lp_contact_sales_note}
                onChange={(e) => updateForm((p) => ({ ...p, lp_contact_sales_note: e.target.value }))}
              />
            </div>
          </div>
        </div>
      )}

      {/* Newsletter Tab */}
      {activeTab === 'newsletter' && (
        <div className="rounded-lg border p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold">{t('Newsletter Section')}</h4>
              <p className="text-xs text-muted-foreground">{t('Manage newsletter heading, subtitle, and button label')}</p>
            </div>
            <Switch
              checked={form.lp_newsletter_enabled}
              onCheckedChange={(checked) => updateForm((p) => ({ ...p, lp_newsletter_enabled: checked }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>{t('Section Tag')}</Label>
              <Input
                value={form.lp_newsletter_tag}
                onChange={(e) => updateForm((p) => ({ ...p, lp_newsletter_tag: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('Section Heading')}</Label>
              <Input
                value={form.lp_newsletter_title}
                onChange={(e) => updateForm((p) => ({ ...p, lp_newsletter_title: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>{t('Section Subtitle')}</Label>
            <Textarea
              rows={2}
              value={form.lp_newsletter_subtitle}
              onChange={(e) => updateForm((p) => ({ ...p, lp_newsletter_subtitle: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>{t('Input Placeholder')}</Label>
              <Input
                value={form.lp_newsletter_placeholder}
                onChange={(e) => updateForm((p) => ({ ...p, lp_newsletter_placeholder: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('Subscribe Button Text')}</Label>
              <Input
                value={form.lp_newsletter_btn}
                onChange={(e) => updateForm((p) => ({ ...p, lp_newsletter_btn: e.target.value }))}
              />
            </div>
          </div>
        </div>
      )}
    </SettingsSection>
  );
}
