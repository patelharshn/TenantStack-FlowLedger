import { CountryFlag } from '@/components/ui/country-flag';
import { useState, useEffect, useMemo } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/authenticated-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Save, RefreshCw, Globe, Edit3, Trash2, Power, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { TranslationItem } from '@/components/ui/translation-item';
import { Pagination } from '@/components/ui/pagination';
import { SearchInput } from '@/components/ui/search-input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import languagesData from '@/../lang/language.json';
import { useTranslation } from 'react-i18next';

interface Language {
    code: string;
    name: string;
    countryCode: string;
    enabled?: boolean;
    flag?: string;
}

interface LanguageManageProps {
    currentLanguage: string;
    translations: {
        current_page: number;
        data: Record<string, string>;
        first_page_url: string;
        from: number;
        last_page: number;
        last_page_url: string;
        next_page_url: string | null;
        path: string;
        per_page: number;
        prev_page_url: string | null;
        to: number;
        total: number;
    };
    availableLanguages: Array<{
        code: string;
        name: string;
        countryCode: string;
        flag: string;
    }>;
    isCurrentLanguageEnabled: boolean;
    filters: {
        search: string;
    };
}

const getCountryFlag = (countryCode: string): string => {
    const codePoints = countryCode
        .toUpperCase()
        .split('')
        .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
};

export default function LanguageManage({ 
    currentLanguage, 
    translations: paginatedTranslations,
    availableLanguages,
    isCurrentLanguageEnabled,
    filters
}: LanguageManageProps) {
    const { t } = useTranslation();
    const [selectedLanguage, setSelectedLanguage] = useState(currentLanguage);
    const [translations, setTranslations] = useState<Record<string, string>>({});
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
    const [pendingLanguageChange, setPendingLanguageChange] = useState<string | null>(null);
    const [isToggling, setIsToggling] = useState(false);
    const itemsPerPage = 50;

     // Use availableLanguages from props instead of static languagesData
    const languages: Language[] = (availableLanguages || languagesData)
        .map((lang: Language) => ({
            ...lang,
            flag: getCountryFlag(lang.countryCode)
        }));

    const currentTranslationsKeys = useMemo(() => {
        return Object.keys(paginatedTranslations.data || {});
    }, [paginatedTranslations.data]);

    // Sync state when props/pagination data changes
    useEffect(() => {
        setTranslations(paginatedTranslations.data || {});
    }, [paginatedTranslations.data]);

    // Handle search with debounce
    const handleSearch = () => {
        const params = new URLSearchParams(window.location.search);
        params.set('search', searchTerm);
        params.set('page', '1');
        params.set('lang', selectedLanguage);
        router.get(route('languages.manage'), Object.fromEntries(params), { preserveState: true });
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            handleSearch();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    // Load translations for selected language
    const loadLanguageTranslations = async (languageCode: string) => {
        setIsLoading(true);
        try {
            const response = await fetch(route('languages.translations', languageCode));
            if (!response.ok) throw new Error('Failed to fetch');
            const data = await response.json();
            
            if (data.translations) {
                setTranslations(data.translations);
                setHasChanges(false);
            }
        } catch (error) {
            toast.error('Failed to load translations');
        } finally {
            setIsLoading(false);
        }
    };

    // Handle language change
    const handleLanguageChange = (languageCode: string) => {
        const proceedWithChange = () => {
            setSelectedLanguage(languageCode);
            router.get(route('languages.manage'), { lang: languageCode }, { preserveState: true, replace: true });
        };
        
        if (hasChanges) {
            setPendingLanguageChange(languageCode);
            setShowUnsavedConfirm(true);
        } else {
            proceedWithChange();
        }
    };

    const handleConfirmLanguageChange = () => {
        if (pendingLanguageChange) {
            setSelectedLanguage(pendingLanguageChange);
            setHasChanges(false);
            router.get(route('languages.manage'), { lang: pendingLanguageChange }, { preserveState: true, replace: true });
        }
        setShowUnsavedConfirm(false);
        setPendingLanguageChange(null);
    };

    // Handle translation value change
    const handleTranslationChange = (key: string, value: string) => {
        setTranslations(prev => ({
            ...prev,
            [key]: value
        }));
        setHasChanges(true);
    };

    // Handle delete language
    const handleDeleteLanguage = async () => {
        try {
            const response = await fetch(route('languages.delete', selectedLanguage), {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                toast.success(t('Language deleted successfully'));
                setShowDeleteConfirm(false);
                // Redirect to English
                router.get(route('languages.manage'), { lang: 'en' });
            } else {
                const data = await response.json();
                toast.error(data.error || t('Failed to delete language'));
            }
        } catch (error) {
            toast.error(t('Failed to delete language'));
        }
    };

    // Handle toggle language status
    const handleToggleLanguage = async () => {
        setIsToggling(true);
        try {
            const response = await fetch(route('languages.toggle', selectedLanguage), {
                method: 'PATCH',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                toast.success(t('Language status updated successfully'));
                router.get(route('languages.manage'), { lang: 'en' });
            } else {
                const data = await response.json();
                toast.error(data.error || t('Failed to update language status'));
            }
        } catch (error) {
            toast.error(t('Failed to update language status'));
        } finally {
            setIsToggling(false);
        }
    };

    // Save translations
    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await fetch(route('languages.update', selectedLanguage), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({ translations })
            });
            if (response.ok) {
                toast.success(t('Translations saved successfully'));
                setHasChanges(false);
            } else {
                toast.error(t('Failed to save translations'));
            }
        } catch (error) {
            toast.error(t('Failed to save translations'));
        } finally {
            setIsSaving(false);
        }
    };

    const currentLang = availableLanguages.find(lang => lang.code === selectedLanguage);

    return (
        <AuthenticatedLayout
            breadcrumbs={[{label: 'Languages'}]}
            pageTitle="Language Management"
            pageActions={
                <div className="flex items-center gap-2">
                        {hasChanges && (
                            <Badge variant="secondary" className="animate-pulse">
                                {t('Unsaved changes')}
                            </Badge>
                        )}
                        {selectedLanguage !== 'en' && (
                            <>
                                <Button 
                                    onClick={handleToggleLanguage}
                                    variant="outline"
                                    size="sm"
                                    disabled={isToggling}
                                    className="gap-2"
                                >
                                    {isToggling ? (
                                        <RefreshCw className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Power className="h-4 w-4" />
                                    )}
                                    {isToggling ? t('Updating...') : (isCurrentLanguageEnabled ? t('Disable Language') : t('Enable Language'))}
                                </Button>
                                <Button 
                                    onClick={() => setShowDeleteConfirm(true)}
                                    variant="destructive"
                                    size="sm"
                                    className="gap-2"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    {t('Delete Language')}
                                </Button>
                            </>
                        )}
                        <Button 
                            onClick={handleSave} 
                            disabled={!hasChanges || isSaving}
                            className="gap-2"
                        >
                            {isSaving ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            {t('Save Changes')}
                        </Button>
                </div>
            }
        >
            <Head title="Languages" />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Translation Source Sidebar */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                                <Globe className="h-4 w-4" />
                                {t('Translation Source')}
                            </CardTitle>
                            <CardDescription>
                                {t('Select translation source to edit')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="max-h-[85vh] overflow-auto scrollbar-hover-only">
                                <Button
                                variant="default"
                                className="w-full justify-start gap-2"
                                disabled={isLoading}
                            >
                                <Globe className="h-4 w-4" />
                                <span>{t('General')}</span>
                                <Edit3 className="h-3 w-3 ms-auto" />
                            </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Translation Editor */}
                    <Card className="lg:col-span-3">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-4 mb-2">
                                <div>
                                    <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                                        {currentLang?.flag} {currentLang?.name} {t('Translations')}
                                    </CardTitle>
                                    <CardDescription>
                                        {t('Edit translation keys and values for')} {currentLang?.name}
                                    </CardDescription>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <SearchInput
                                        value={searchTerm}
                                        onChange={setSearchTerm}
                                        onSearch={() => handleSearch()}
                                        placeholder={t('Search translations...')}
                                    />
                                    <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                                        <SelectTrigger className="w-full sm:w-48">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {languages.filter(language => language?.enabled !== false).map((language) => {
                                                const isEnabled = availableLanguages.some(lang => lang.code === language.code);
                                                return (
                                                    <SelectItem 
                                                        key={language.code} 
                                                        value={language.code}
                                                        className={!isEnabled ? "opacity-50" : ""}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <CountryFlag countryCode={language.countryCode} />
                                                            <span>{language.name}</span>
                                                            {!isEnabled && (
                                                                <Lock className="h-3 w-3 ms-auto text-muted-foreground" />
                                                            )}
                                                        </div>
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {(
                                <div>
                                    {isLoading ? (
                                        <div className="flex items-center justify-center py-8">
                                            <RefreshCw className="h-6 w-6 animate-spin" />
                                            <span className="ms-2">{t('Loading translations...')}</span>
                                        </div>
                                    ) : currentTranslationsKeys.length === 0 ? (
                                        <div className="text-center py-8 text-muted-foreground">
                                            {searchTerm ? t('No translations found matching your search.') : t('No translations available.')}
                                        </div>
                                    ) : (
                                        <div className="border rounded-lg">
                                            <div className="hidden md:grid grid-cols-5 gap-4 p-3 bg-muted/50 border-b font-medium text-sm">
                                                <div className="col-span-2">{t('Translation Key')}</div>
                                                <div className="col-span-3">{t('Translation Value')}</div>
                                            </div>
                                            <div className="max-h-[55vh] min-h-[16rem] overflow-y-auto overscroll-contain scrollbar-hover-only">
                                                {currentTranslationsKeys.map((key) => (
                                                    <TranslationItem
                                                        key={key}
                                                        translationKey={key}
                                                        value={translations[key] || ''}
                                                        onChange={(k, v) => handleTranslationChange(k, v)}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {paginatedTranslations.last_page > 1 && (
                                        <div className="mt-4">
                                             <Pagination
                                                data={paginatedTranslations}
                                                routeName="languages.manage"
                                                filters={{ lang: selectedLanguage, search: searchTerm }}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                
            <ConfirmationDialog
                open={showDeleteConfirm}
                onOpenChange={setShowDeleteConfirm}
                title={t('Delete Language')}
                message={`${t('Are you sure you want to delete the')} ${selectedLanguage} ${t('language? This will remove all translation files and cannot be undone.')}`}
                confirmText={t('Delete')}
                onConfirm={handleDeleteLanguage}
                variant="destructive"
            />

            <ConfirmationDialog
                open={showUnsavedConfirm}
                onOpenChange={setShowUnsavedConfirm}
                title={t('Unsaved Changes')}
                message={t('You have unsaved changes. Do you want to discard them?')}
                confirmText={t('Discard Changes')}
                onConfirm={handleConfirmLanguageChange}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}