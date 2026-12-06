import { PropsWithChildren, ReactNode } from "react";
import {AppSidebar} from "@/components/app-sidebar";
import {SidebarInset, SidebarProvider, SidebarTrigger} from "@/components/ui/sidebar";
import {Separator} from "@/components/ui/separator";
import { NavUser } from "@/components/nav-user";
import { usePage, router } from "@inertiajs/react";
import { PageProps } from "@/types";
import { BrandProvider, useBrand } from "@/contexts/brand-context";
import { useFavicon } from "@/hooks/use-favicon";
import CookieConsent from "@/components/cookie-consent";
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { PageBreadcrumb } from "@/components/ui/page-breadcrumb";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserX } from "lucide-react";

function AuthenticatedLayoutContent({
    header,
    children,
    breadcrumbs,
    pageTitle,
    pageActions
}: PropsWithChildren<{
    header?: ReactNode;
    breadcrumbs?: Array<{label: string, url?: string}>;
    pageTitle?: string;
    pageActions?: ReactNode;
    className?: string;
}>) {
    const { t } = useTranslation();
    const { auth, companyAllSetting, adminAllSetting } = usePage<PageProps>().props as any;
    const { settings } = useBrand();
    useFavicon();



    return (
        <>
        <div
            className={settings.layoutDirection === 'rtl' ? 'rtl' : 'ltr'}
            data-theme={settings.themeMode}
            dir={settings.layoutDirection === 'rtl' ? 'rtl' : 'ltr'}
            style={{ direction: settings.layoutDirection === 'rtl' ? 'rtl' : 'ltr' }}
        >
        <SidebarProvider defaultOpen={true}>
            <AppSidebar />

            <SidebarInset className="overflow-visible"
                style={{ direction: settings.layoutDirection === 'rtl' ? 'rtl' : 'ltr' }}
                dir={settings.layoutDirection === 'rtl' ? 'rtl' : 'ltr'}
            >
                <header
                    className={`bg-background flex h-12 shrink-0 items-center gap-2 px-4 py-1 border-b mb-2 justify-between`}
                    >
                    {/* Sidebar + Breadcrumb */}
                    <div className={`flex min-w-0 items-center gap-2`} >
                        {/* SidebarTrigger */}
                        <SidebarTrigger className="-ms-1" />

                        {/* Separator */}
                        <Separator orientation="vertical" className="me-2 h-4" />

                        {/* Breadcrumb */}
                        <PageBreadcrumb
                            homeUrl={route("dashboard")}
                            items={breadcrumbs ?? (typeof header === 'string' ? [{ label: header }] : [])}
                            className=""
                        />
                    </div>

                    {/* NavUser */}
                    <div className="flex items-center gap-2">
                        {/* Leave Impersonation Button */}
                        {auth.impersonating && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.post(route('users.leave-impersonation'))}
                                className="text-orange-600 border-orange-600 hover:bg-orange-50"
                            >
                                <UserX className="h-4 w-4 sm:me-2" />
                                <span className="hidden sm:inline">{t('Leave Login As User')}</span>
                            </Button>
                        )}
                        {/* Theme Mode Toggle */}
                        <ThemeToggle />
                        <NavUser user={auth.user} inHeader={true} />
                    </div>
                </header>

                <main className="min-w-0 p-3 sm:p-4 md:pt-0 h-full">
                    {pageTitle && (
                        <div className="mb-4 flex flex-wrap items-center gap-2" dir={settings.layoutDirection}>
                            <h1 className="min-w-0 flex-1 truncate text-lg font-semibold sm:text-xl">{pageTitle}</h1>
                            <div className="flex-shrink-0">{pageActions}</div>
                        </div>
                    )}
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
        <CookieConsent settings={adminAllSetting || {}} />
        </div>
        </>
    );
}

export default function AuthenticatedLayout(props: PropsWithChildren<{
    header?: ReactNode;
    breadcrumbs?: Array<{label: string, url?: string}>;
    pageTitle?: string;
    pageActions?: ReactNode;
    className?: string;
}>) {
    return (
        <BrandProvider>
            <AuthenticatedLayoutContent {...props} />
        </BrandProvider>
    );
}
