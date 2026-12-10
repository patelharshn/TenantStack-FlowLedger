import { useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { InputError } from '@/components/ui/input-error';
import { SettingsCard, SettingsRow } from '@/components/ui/settings-section';
import { PlanCard } from './components/plan-card';
import { BillingToggle } from './components/billing-toggle';
import { useState } from 'react';
import { FileText, Gauge, Tag, ToggleRight } from 'lucide-react';
import { formatAdminCurrency } from '@/utils/helpers';

interface Plan {
    id?: number;
    name: string;
    description: string;
    number_of_users: number;
    status: boolean;
    free_plan: boolean;
    package_price_yearly: number;
    package_price_monthly: number;
    storage_limit: number;
    max_projects: number;
    max_tasks: number;
    max_clients: number;
    max_invoices: number;
    trial: boolean;
    trial_days: number;
}

interface Props {
    plan?: Plan;
    isEdit?: boolean;
}

function PlanForm({ plan, isEdit = false }: Props) {
    const { t } = useTranslation();

    const getCurrencySymbol = () => {
        return formatAdminCurrency(1).replace(/[\d\s.,]/g, '').trim();
    };

    const { data, setData, post, put, processing, errors } = useForm({
        name: plan?.name || '',
        description: plan?.description || '',
        number_of_users: plan?.number_of_users || 1,
        storage_limit: plan?.storage_limit || 0,
        total: plan?.storage_limit || 0,
        max_projects: plan?.max_projects ?? -1,
        max_tasks: plan?.max_tasks ?? -1,
        max_clients: plan?.max_clients ?? -1,
        max_invoices: plan?.max_invoices ?? -1,
        status: plan?.status ?? true,
        free_plan: plan?.free_plan ?? false,
        package_price_yearly: plan?.package_price_yearly || 0,
        package_price_monthly: plan?.package_price_monthly || 0,

        trial: plan?.trial ?? false,
        trial_days: plan?.trial_days || 0,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        if (isEdit && plan) {
            put(route('plans.update', plan.id));
        } else {
            post(route('plans.store'));
        }
    };

    const [previewPeriod, setPreviewPeriod] = useState<'monthly' | 'yearly'>('monthly');

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="space-y-6">
                    <SettingsCard icon={FileText} title={t('Plan Information')} description={t('Name and description shown to customers')}>
                        <div className="space-y-4">
                            <div>
                                <Label required>{t('Plan Name')}</Label>
                                <Input className="mt-2" placeholder={t('Enter plan name')} value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                <InputError message={errors.name} />
                            </div>
                            <div>
                                <Label>{t('Description')}</Label>
                                <Textarea className="mt-2" placeholder={t('Enter plan description')} value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} />
                                <InputError message={errors.description} />
                            </div>
                        </div>
                    </SettingsCard>

                    <SettingsCard icon={Gauge} title={t('Limits')} description={t('What is included in this plan')}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <Label>{t('Max Users')}</Label>
                                <Input className="mt-2" type="number" placeholder={t('Enter max users')} value={data.number_of_users || ''} onChange={(e) => setData('number_of_users', parseInt(e.target.value) || 0)} />
                                <p className="mt-1 text-xs text-muted-foreground">{t('Note: "-1" for Unlimited')}</p>
                                <InputError message={errors.number_of_users} />
                            </div>
                            <div>
                                <Label>{t('Storage Limit (GB)')}</Label>
                                <Input className="mt-2" type="number" placeholder={t('Enter storage limit in GB')} value={data.storage_limit || ''} onChange={(e) => {
                                    const value = parseInt(e.target.value) || 0;
                                    setData('storage_limit', value);
                                    setData('total', value);
                                }} />
                                <InputError message={errors.storage_limit} />
                            </div>
                            <div>
                                <Label>{t('Max Projects')}</Label>
                                <Input className="mt-2" type="number" min={-1} placeholder={t('Max Projects')} value={data.max_projects} onChange={(e) => setData('max_projects', e.target.value === '' ? -1 : parseInt(e.target.value))} />
                                <p className="mt-1 text-xs text-muted-foreground">{t('Note: "-1" for Unlimited')}</p>
                                <InputError message={errors.max_projects} />
                            </div>
                            <div>
                                <Label>{t('Max Tasks')}</Label>
                                <Input className="mt-2" type="number" min={-1} placeholder={t('Max Tasks')} value={data.max_tasks} onChange={(e) => setData('max_tasks', e.target.value === '' ? -1 : parseInt(e.target.value))} />
                                <p className="mt-1 text-xs text-muted-foreground">{t('Note: "-1" for Unlimited')}</p>
                                <InputError message={errors.max_tasks} />
                            </div>
                            <div>
                                <Label>{t('Max Clients')}</Label>
                                <Input className="mt-2" type="number" min={-1} placeholder={t('Max Clients')} value={data.max_clients} onChange={(e) => setData('max_clients', e.target.value === '' ? -1 : parseInt(e.target.value))} />
                                <p className="mt-1 text-xs text-muted-foreground">{t('Note: "-1" for Unlimited')}</p>
                                <InputError message={errors.max_clients} />
                            </div>
                            <div>
                                <Label>{t('Max Invoices')}</Label>
                                <Input className="mt-2" type="number" min={-1} placeholder={t('Max Invoices')} value={data.max_invoices} onChange={(e) => setData('max_invoices', e.target.value === '' ? -1 : parseInt(e.target.value))} />
                                <p className="mt-1 text-xs text-muted-foreground">{t('Note: "-1" for Unlimited')}</p>
                                <InputError message={errors.max_invoices} />
                            </div>
                        </div>
                    </SettingsCard>

                    {!data.free_plan && (
                        <SettingsCard icon={Tag} title={t('Pricing')} description={t('Set the price for each billing period')}>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <Label>{t('Monthly')} ({getCurrencySymbol()})</Label>
                                    <Input className="mt-2" type="number" step="0.01" placeholder={t('Enter monthly price')} value={data.package_price_monthly || 0} onChange={(e) => setData('package_price_monthly', parseFloat(e.target.value) || 0)} />
                                    <InputError message={errors.package_price_monthly} />
                                </div>
                                <div>
                                    <Label>{t('Yearly')} ({getCurrencySymbol()})</Label>
                                    <Input className="mt-2" type="number" step="0.01" placeholder={t('Enter yearly price')} value={data.package_price_yearly || 0} onChange={(e) => setData('package_price_yearly', parseFloat(e.target.value) || 0)} />
                                    <InputError message={errors.package_price_yearly} />
                                </div>
                            </div>
                        </SettingsCard>
                    )}

                    <SettingsCard icon={ToggleRight} title={t('Availability')} description={t('Control how customers can use this plan')}>
                        <div className="space-y-3">
                            <SettingsRow title={t('Active')} description={t('Inactive plans are hidden from customers')}>
                                <Switch checked={data.status} onCheckedChange={(checked) => setData('status', checked)} />
                            </SettingsRow>
                            <SettingsRow title={t('Free')} description={t('No payment is required for this plan')}>
                                <Switch checked={data.free_plan} onCheckedChange={(checked) => setData('free_plan', checked)} />
                            </SettingsRow>
                            <SettingsRow title={t('Trial')} description={t('Let new customers try this plan before paying')}>
                                <Switch checked={data.trial} onCheckedChange={(checked) => setData('trial', checked)} />
                            </SettingsRow>
                            {data.trial && (
                                <div>
                                    <Label>{t('Trial Days')}</Label>
                                    <Input className="mt-2" type="number" placeholder={t('Enter trial days')} value={data.trial_days || 0} onChange={(e) => setData('trial_days', parseInt(e.target.value) || 0)} />
                                    <InputError message={errors.trial_days} />
                                </div>
                            )}
                        </div>
                    </SettingsCard>
                </div>

                {/* Live preview */}
                <aside className="xl:sticky xl:top-4 xl:self-start">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-muted-foreground">{t('Live Preview')}</h3>
                            <BillingToggle value={previewPeriod} onChange={setPreviewPeriod} />
                        </div>
                        <PlanCard plan={data as any} period={previewPeriod} showStatus />
                    </div>
                </aside>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => window.history.back()}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={processing} className="w-full sm:w-auto">
                    {processing ? (isEdit ? t('Updating...') : t('Creating...')) : (isEdit ? t('Update') : t('Create'))}
                </Button>
            </div>
        </form>
    );
}

export default PlanForm;
export { PlanForm };
