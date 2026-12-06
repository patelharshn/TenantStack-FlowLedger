import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import LandingPageSettings, {
  buildLandingFormState,
  LandingPageFormState,
} from '@/pages/settings/components/landing-page-settings';
import { getImagePath } from '@/utils/helpers';
import { Eye, ExternalLink, MoreHorizontal } from 'lucide-react';

export default function LandingPageSettingsPage() {
  const { t } = useTranslation();
  const { auth, globalSettings = {} } = usePage().props as any;
  const [preview, setPreview] = useState<LandingPageFormState>(() =>
    buildLandingFormState(globalSettings)
  );

  const logoUrl = globalSettings?.logo_dark ? getImagePath(globalSettings.logo_dark) : '';
  const appName = globalSettings?.titleText || 'Tenant Stack';

  return (
    <AuthenticatedLayout
      breadcrumbs={[{ label: t('Landing Page') }]}
      pageTitle={t('Landing Page Settings')}
    >
      <Head title={t('Landing Page Settings')} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Settings Form */}
        <div className="xl:col-span-8 bg-card border border-border rounded-xl p-5 sm:p-6">
          <LandingPageSettings
            userSettings={globalSettings}
            auth={auth}
            onFormChange={setPreview}
          />
        </div>

        {/* Right: Sticky Sidebar Live Preview */}
        <aside className="xl:col-span-4 xl:sticky xl:top-20">
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Eye className="h-4 w-4 text-primary" />
                <span>{t('Live Preview')}</span>
              </div>
              <a
                href={route('home')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <span>{t('Open Page')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="p-3 bg-[#e6e4e6]/30">
              <div className="rounded-lg border border-[#e6e4e6] bg-[#fdfcfc] text-[#2f3035] overflow-hidden text-[10px]">
                {/* Preview Header */}
                <div className="px-3 py-2 border-b border-[#e6e4e6] flex items-center justify-between gap-2 bg-[#fdfcfc]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {logoUrl ? (
                      <img src={logoUrl} alt={appName} className="h-4 w-auto object-contain" />
                    ) : (
                      <span className="font-bold text-[11px] truncate">{appName}</span>
                    )}
                  </div>

                  {preview.lp_header_show_nav && (
                    <div className="flex items-center gap-2 text-[9px] text-[#6f7075] min-w-0">
                      {preview.lp_header_menus.slice(0, 3).map((m, idx) => (
                        <span key={idx} className="truncate max-w-[54px]">
                          {m.label}
                        </span>
                      ))}
                      {preview.lp_header_menus.length > 3 && (
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#2f3035]">
                          {t('More')}
                          <MoreHorizontal className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="px-1.5 py-0.5 text-[9px] text-[#2f3035]">
                      {preview.lp_header_login_text}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-primary text-[#fdfcfc] text-[9px] font-semibold">
                      {preview.lp_header_cta_text}
                    </span>
                  </div>
                </div>

                {/* Preview Hero */}
                <div className="p-3.5 border-b border-[#e6e4e6] space-y-2">
                  {preview.lp_hero_badge && (
                    <span className="inline-block rounded-full bg-primary/25 border border-primary/40 px-2 py-0.5 text-[8px] font-semibold">
                      {preview.lp_hero_badge}
                    </span>
                  )}
                  <h4 className="font-bold text-xs leading-snug text-[#2f3035]">
                    {preview.lp_hero_title}
                  </h4>
                  <p className="text-[9px] text-[#6f7075] line-clamp-2">
                    {preview.lp_hero_subtitle}
                  </p>
                  <div className="flex gap-1.5 pt-1">
                    <span className="px-2 py-1 rounded bg-primary text-[#fdfcfc] text-[9px] font-semibold">
                      {preview.lp_hero_primary_btn}
                    </span>
                    <span className="px-2 py-1 rounded border border-[#e6e4e6] text-[9px] font-medium">
                      {preview.lp_hero_secondary_btn}
                    </span>
                  </div>
                </div>

                {/* Preview Features */}
                {preview.lp_features_enabled && (
                  <div className="p-3 border-b border-[#e6e4e6] bg-[#e6e4e6]/20 space-y-1.5">
                    <span className="text-[8px] font-bold uppercase text-primary">
                      {preview.lp_features_tag}
                    </span>
                    <div className="font-semibold text-[10px] truncate">
                      {preview.lp_features_title}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {preview.lp_features_items.slice(0, 3).map((f, i) => (
                        <div key={i} className="rounded border border-[#e6e4e6] bg-[#fdfcfc] p-1.5">
                          <div className="font-semibold text-[8px] truncate">{f.title}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Preview Pricing & Steps */}
                {(preview.lp_pricing_enabled || preview.lp_steps_enabled) && (
                  <div className="px-3 py-2 border-b border-[#e6e4e6] flex items-center justify-between text-[9px]">
                    {preview.lp_pricing_enabled && (
                      <span className="font-medium truncate">{preview.lp_pricing_tag}</span>
                    )}
                    {preview.lp_steps_enabled && (
                      <span className="text-[#6f7075] truncate">{preview.lp_steps_tag}</span>
                    )}
                  </div>
                )}

                {/* Preview Contact */}
                {preview.lp_contact_enabled && (
                  <div className="px-3 py-2 border-b border-[#e6e4e6] flex items-center justify-between text-[9px]">
                    <span className="font-semibold">{preview.lp_contact_tag}</span>
                    <span className="text-[#6f7075] truncate">{preview.lp_contact_email}</span>
                  </div>
                )}

                {/* Preview Newsletter */}
                {preview.lp_newsletter_enabled && (
                  <div className="px-3 py-2.5 bg-[#2f3035] text-[#fdfcfc] flex items-center justify-between gap-2">
                    <span className="text-[9px] font-semibold truncate">
                      {preview.lp_newsletter_title}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-primary text-[#fdfcfc] text-[8px] font-semibold shrink-0">
                      {preview.lp_newsletter_btn}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </AuthenticatedLayout>
  );
}
