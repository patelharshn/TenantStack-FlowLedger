import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from 'react-i18next';
import InstallerLayout from '@/layouts/installer-layout';
import { SetupLoadingOverlay } from '@/components/LoadingAnimation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function Environment({ timezones }: { timezones: string[] }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        app_name: 'Tenant Stack',
        app_url: window.location.href.split('/install')[0].replace(/\/+$/, ''),
        app_timezone: 'UTC',
        db_connection: 'mysql',
        db_host: '127.0.0.1',
        db_port: '3306',
        db_database: '',
        db_username: '',
        db_password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('installer.environment.store'), {
            forceFormData: true,
        });
    };

    return (
        <InstallerLayout
            title={t('Installation - Environment')}
            step="environment"
            heading={t('Environment Configuration')}
            footer={
                <>
                    <Link
                        href={route('installer.permissions')}
                        className="inline-flex items-center gap-2 py-2.5 px-4 border border-[#e6e4e6] rounded-lg text-sm font-medium text-[#2f3035] bg-[#fdfcfc] hover:bg-[#e6e4e6]/40 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t('Back')}</span>
                    </Link>
                    <button
                        type="submit"
                        form="environment-form"
                        className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg text-sm font-semibold text-[#fdfcfc] bg-[#f87941] hover:bg-[#e0652f] disabled:opacity-50 transition-colors shadow-sm"
                        disabled={processing}
                    >
                        <span>{processing ? t('Saving...') : t('Next')}</span>
                        <ArrowRight className="h-4 w-4" />
                    </button>
                </>
            }
        >
            {processing && (
                <SetupLoadingOverlay
                    title={t('Configuring environment...')}
                    steps={[
                        t('Validating settings...'),
                        t('Testing database connection...'),
                        t('Saving configuration...'),
                    ]}
                />
            )}

            <form id="environment-form" onSubmit={submit} className="space-y-4">
                {Object.keys(errors).length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3.5">
                        {Object.entries(errors).map(([key, message]) => (
                            <div key={key} className="text-xs text-red-700 mb-0.5">
                                <strong>{key}:</strong> {Array.isArray(message) ? message[0] : message}
                            </div>
                        ))}
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="app_name">{t('Application Name')}</Label>
                        <Input
                            id="app_name"
                            type="text"
                            value={data.app_name}
                            onChange={(e) => setData('app_name', e.target.value)}
                            className="h-10"
                            required
                        />
                        <InputError message={errors.app_name} />
                    </div>

                    <div className="space-y-1.5">
                        <Label>{t('Timezone')}</Label>
                        <Select value={data.app_timezone} onValueChange={(value) => setData('app_timezone', value)}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder="Select timezone" />
                            </SelectTrigger>
                            <SelectContent searchable>
                                {timezones.map((tz) => (
                                    <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.app_timezone} />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="app_url">{t('Application URL')}</Label>
                        <Input
                            id="app_url"
                            type="url"
                            value={data.app_url}
                            onChange={(e) => setData('app_url', e.target.value)}
                            className="h-10"
                            required
                        />
                        <InputError message={errors.app_url} />
                    </div>

                    <div className="space-y-1.5">
                        <Label>{t('Database Connection')}</Label>
                        <Select value={data.db_connection} onValueChange={(value) => setData('db_connection', value)}>
                            <SelectTrigger className="h-10">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="mysql">MySQL</SelectItem>
                                <SelectItem value="pgsql">PostgreSQL</SelectItem>
                                <SelectItem value="sqlite">SQLite</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {data.db_connection !== 'sqlite' && (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="sm:col-span-2 space-y-1.5">
                                <Label htmlFor="db_host">{t('Database Host')}</Label>
                                <Input
                                    id="db_host"
                                    type="text"
                                    value={data.db_host}
                                    onChange={(e) => setData('db_host', e.target.value)}
                                    className="h-10"
                                    required
                                />
                                <InputError message={errors.db_host} />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="db_port">{t('Database Port')}</Label>
                                <Input
                                    id="db_port"
                                    type="number"
                                    value={data.db_port}
                                    onChange={(e) => setData('db_port', e.target.value)}
                                    className="h-10"
                                    required
                                />
                                <InputError message={errors.db_port} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="db_username">{t('Database Username')}</Label>
                                <Input
                                    id="db_username"
                                    type="text"
                                    value={data.db_username}
                                    onChange={(e) => setData('db_username', e.target.value)}
                                    className="h-10"
                                    required
                                />
                                <InputError message={errors.db_username} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="db_password">{t('Database Password')}</Label>
                                <Input
                                    id="db_password"
                                    type="password"
                                    value={data.db_password}
                                    onChange={(e) => setData('db_password', e.target.value)}
                                    className="h-10"
                                />
                            </div>
                        </div>
                    </>
                )}

                <div className="space-y-1.5">
                    <Label htmlFor="db_database">{t('Database Name')}</Label>
                    <Input
                        id="db_database"
                        type="text"
                        value={data.db_database}
                        onChange={(e) => setData('db_database', e.target.value)}
                        className="h-10"
                        required
                    />
                    <InputError message={errors.db_database} />
                </div>

                {(errors as Record<string, string>).database && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {(errors as Record<string, string>).database}
                    </div>
                )}
            </form>
        </InstallerLayout>
    );
}
