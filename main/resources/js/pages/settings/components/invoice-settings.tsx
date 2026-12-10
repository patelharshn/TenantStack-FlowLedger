import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SettingsSection } from '@/components/ui/settings-section';
import { toast } from 'sonner';
import { FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';

interface InvoiceSettingsProps {
  userSettings?: Record<string, string>;
  auth?: any;
}

interface InvoiceSettingsState {
  invoice_prefix: string;
  quote_prefix: string;
  invoice_next_number: string;
  quote_next_number: string;
  invoice_default_due_days: string;
  invoice_default_tax: string;
  invoice_default_terms: string;
  invoice_footer: string;
  invoice_company_address: string;
  stripe_enabled: boolean;
  paypal_enabled: boolean;
  stripe_key: string;
  stripe_secret: string;
  paypal_client_id: string;
  paypal_secret_key: string;
  paypal_mode: string;
}

const buildState = (userSettings?: Record<string, string>): InvoiceSettingsState => {
  const methods = (userSettings?.invoice_payment_methods || '').split(',').map((m) => m.trim());
  return {
    invoice_prefix: userSettings?.invoice_prefix || 'INV-',
    quote_prefix: userSettings?.quote_prefix || 'QUO-',
    invoice_next_number: userSettings?.invoice_next_number || '1',
    quote_next_number: userSettings?.quote_next_number || '1',
    invoice_default_due_days: userSettings?.invoice_default_due_days || '30',
    invoice_default_tax: userSettings?.invoice_default_tax || 'none',
    invoice_default_terms: userSettings?.invoice_default_terms || '',
    invoice_footer: userSettings?.invoice_footer || '',
    invoice_company_address: userSettings?.invoice_company_address || '',
    stripe_enabled: methods.includes('stripe'),
    paypal_enabled: methods.includes('paypal'),
    stripe_key: userSettings?.stripe_key || '',
    stripe_secret: userSettings?.stripe_secret || '',
    paypal_client_id: userSettings?.paypal_client_id || '',
    paypal_secret_key: userSettings?.paypal_secret_key || '',
    paypal_mode: userSettings?.paypal_mode || 'sandbox',
  };
};

export default function InvoiceSettings({ userSettings, auth }: InvoiceSettingsProps) {
  const { t } = useTranslation();
  const { taxes = [] } = usePage().props as any;
  const [isLoading, setIsLoading] = useState(false);
  const canEdit = auth?.user?.permissions?.includes('manage-invoice-settings');
  const [settings, setSettings] = useState<InvoiceSettingsState>(buildState(userSettings));

  useEffect(() => {
    if (userSettings) {
      setSettings(buildState(userSettings));
    }
  }, [userSettings]);

  const handleChange = (name: keyof InvoiceSettingsState, value: string | boolean) => {
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const saveSettings = () => {
    setIsLoading(true);

    const { stripe_enabled, paypal_enabled, invoice_default_tax, ...rest } = settings;
    const payload = {
      ...rest,
      invoice_default_tax: invoice_default_tax === 'none' ? '' : invoice_default_tax,
      invoice_payment_methods: [stripe_enabled ? 'stripe' : '', paypal_enabled ? 'paypal' : ''].filter(Boolean),
    };

    router.post(route('settings.invoice.update'), {
      settings: payload
    }, {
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
        const errorMessage = errors.error || Object.values(errors).join(', ') || t('Failed to save invoice settings');
        toast.error(errorMessage);
      }
    });
  };

  return (
    <SettingsSection
      icon={FileText}
      title={t('Invoice Settings')}
      description={t('Configure numbering, defaults and online payments for invoices and quotes')}
      canEdit={canEdit}
      onSave={saveSettings}
      saving={isLoading}
    >
      <div className="space-y-8">
        <div className="space-y-4">
          <h4 className="font-medium">{t('Numbering')}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invoice_prefix">{t('Invoice Prefix')}</Label>
              <Input id="invoice_prefix" value={settings.invoice_prefix} onChange={(e) => handleChange('invoice_prefix', e.target.value)} disabled={!canEdit} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoice_next_number">{t('Next Invoice Number')}</Label>
              <Input id="invoice_next_number" type="number" min="1" value={settings.invoice_next_number} onChange={(e) => handleChange('invoice_next_number', e.target.value)} disabled={!canEdit} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quote_prefix">{t('Quote Prefix')}</Label>
              <Input id="quote_prefix" value={settings.quote_prefix} onChange={(e) => handleChange('quote_prefix', e.target.value)} disabled={!canEdit} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quote_next_number">{t('Next Quote Number')}</Label>
              <Input id="quote_next_number" type="number" min="1" value={settings.quote_next_number} onChange={(e) => handleChange('quote_next_number', e.target.value)} disabled={!canEdit} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium">{t('Defaults')}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invoice_default_due_days">{t('Default Due Days')}</Label>
              <Input id="invoice_default_due_days" type="number" min="0" max="365" value={settings.invoice_default_due_days} onChange={(e) => handleChange('invoice_default_due_days', e.target.value)} disabled={!canEdit} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoice_default_tax">{t('Default Tax')}</Label>
              <Select value={settings.invoice_default_tax} onValueChange={(value) => handleChange('invoice_default_tax', value)} disabled={!canEdit}>
                <SelectTrigger>
                  <SelectValue placeholder={t('Select tax')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('No tax')}</SelectItem>
                  {taxes.map((tax: any) => (
                    <SelectItem key={tax.id} value={tax.id.toString()}>{tax.name} ({Number(tax.rate)}%)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="invoice_default_terms">{t('Default Terms')}</Label>
            <Textarea id="invoice_default_terms" rows={3} value={settings.invoice_default_terms} onChange={(e) => handleChange('invoice_default_terms', e.target.value)} disabled={!canEdit} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invoice_company_address">{t('Company Address (shown on documents)')}</Label>
            <Textarea id="invoice_company_address" rows={3} value={settings.invoice_company_address} onChange={(e) => handleChange('invoice_company_address', e.target.value)} disabled={!canEdit} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invoice_footer">{t('Footer')}</Label>
            <Textarea id="invoice_footer" rows={2} value={settings.invoice_footer} onChange={(e) => handleChange('invoice_footer', e.target.value)} disabled={!canEdit} />
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium">{t('Online Payments')}</h4>
          <p className="text-sm text-muted-foreground">{t('Clients can pay invoices from the public payment link using your own gateway keys.')}</p>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <Label htmlFor="stripe_enabled" className="text-base font-medium">{t('Enable Stripe')}</Label>
            <Switch id="stripe_enabled" checked={settings.stripe_enabled} onCheckedChange={(checked) => handleChange('stripe_enabled', checked)} disabled={!canEdit} />
          </div>
          {settings.stripe_enabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stripe_key">{t('Stripe Key')}</Label>
                <Input id="stripe_key" value={settings.stripe_key} onChange={(e) => handleChange('stripe_key', e.target.value)} disabled={!canEdit} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stripe_secret">{t('Stripe Secret Key')}</Label>
                <Input id="stripe_secret" type="password" value={settings.stripe_secret} onChange={(e) => handleChange('stripe_secret', e.target.value)} disabled={!canEdit} />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <Label htmlFor="paypal_enabled" className="text-base font-medium">{t('Enable PayPal')}</Label>
            <Switch id="paypal_enabled" checked={settings.paypal_enabled} onCheckedChange={(checked) => handleChange('paypal_enabled', checked)} disabled={!canEdit} />
          </div>
          {settings.paypal_enabled && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paypal_client_id">{t('PayPal Client ID')}</Label>
                <Input id="paypal_client_id" value={settings.paypal_client_id} onChange={(e) => handleChange('paypal_client_id', e.target.value)} disabled={!canEdit} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paypal_secret_key">{t('PayPal Secret Key')}</Label>
                <Input id="paypal_secret_key" type="password" value={settings.paypal_secret_key} onChange={(e) => handleChange('paypal_secret_key', e.target.value)} disabled={!canEdit} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paypal_mode">{t('Mode')}</Label>
                <Select value={settings.paypal_mode} onValueChange={(value) => handleChange('paypal_mode', value)} disabled={!canEdit}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sandbox">{t('Sandbox')}</SelectItem>
                    <SelectItem value="live">{t('Live')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
      </div>
    </SettingsSection>
  );
}
