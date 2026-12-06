import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ChevronDown, ChevronUp, Cookie, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { router } from '@inertiajs/react';

interface CookieConsentProps {
  settings: {
    enableCookiePopup?: boolean | string | number;
    enableLogging?: boolean | string | number;
    strictlyNecessaryCookies?: boolean | string | number;
    cookieTitle?: string;
    cookieDescription?: string;
    strictlyCookieTitle?: string;
    strictlyCookieDescription?: string;
    contactUsDescription?: string;
    contactUsUrl?: string;
  };
}

export default function CookieConsent({ settings }: CookieConsentProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [acceptedCookies] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const isEnabled = settings.enableCookiePopup === true || settings.enableCookiePopup === '1' || settings.enableCookiePopup === 1;
    
    if (!isEnabled) {
      setIsVisible(false);
      return;
    }
    
    try {
      const consent = localStorage.getItem('cookie-consent');
      if (!consent) {
        setIsVisible(true);
      }
    } catch (error) {
      console.error('Failed to read cookie consent:', error);
      setIsVisible(true);
    }
  }, [settings.enableCookiePopup]);

  const logCookieConsent = (consent: any) => {
    router.post(route('cookie.consent.log'), {
      consent: consent,
      ip: window.location.hostname,
      userAgent: navigator.userAgent
    }, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: () => {},
      onError: () => {}
    });
  };

  const createConsent = (preferences: { necessary: boolean; analytics: boolean; marketing: boolean }) => ({
    ...preferences,
    timestamp: Date.now(),
  });

  const saveConsent = (consent: any) => {
    try {
      localStorage.setItem('cookie-consent', JSON.stringify(consent));
      
      const isLoggingEnabled = settings.enableLogging === true || settings.enableLogging === '1' || settings.enableLogging === 1;
      if (isLoggingEnabled) {
        logCookieConsent(consent);
      }
      
      setIsVisible(false);
    } catch (error) {
      console.error('Failed to save cookie consent:', error);
    }
  };

  const handleAcceptAll = () => {
    const consent = createConsent({ necessary: true, analytics: true, marketing: true });
    saveConsent(consent);
  };

  const handleAcceptSelected = () => {
    const consent = createConsent(acceptedCookies);
    saveConsent(consent);
  };

  const handleReject = () => {
    const consent = createConsent({ necessary: true, analytics: false, marketing: false });
    saveConsent(consent);
  };

  const isEnabled = settings.enableCookiePopup === true || settings.enableCookiePopup === '1' || settings.enableCookiePopup === 1;
  
  if (!isVisible || !isEnabled) {
    return null;
  }

  return (
    <div className="fixed bottom-4 start-4 rtl:left-auto rtl:right-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] animate-setup-enter">
      <div className="bg-card text-card-foreground border border-border rounded-xl shadow-lg overflow-hidden">
        {/* Compact Header */}
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Cookie className="h-4 w-4" />
            </div>
            <h3 className="font-semibold text-sm truncate">
              {settings.cookieTitle || t('Cookie Consent')}
            </h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
            onClick={() => setIsVisible(false)}
            aria-label={t('Close')}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Body */}
        <div className="px-4 pb-4 space-y-3">
          {settings.cookieDescription && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {settings.cookieDescription}
            </p>
          )}

          {settings.strictlyNecessaryCookies && (
            <div className="rounded-lg border border-border bg-muted/40 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="flex items-center gap-1.5 text-start text-xs font-medium text-foreground hover:text-primary transition-colors min-w-0"
                >
                  <span className="truncate">
                    {settings.strictlyCookieTitle || t('Strictly Necessary Cookies')}
                  </span>
                  {showDetails ? (
                    <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  )}
                </button>
                {/* Always on and cannot be changed */}
                <Switch
                  checked={true}
                  aria-readonly="true"
                  tabIndex={-1}
                  className="pointer-events-none scale-90 shrink-0"
                />
              </div>

              {showDetails && (
                <div className="mt-2 pt-2 border-t border-border/70 space-y-1 text-[11px] text-muted-foreground leading-relaxed">
                  {settings.strictlyCookieDescription && (
                    <p>{settings.strictlyCookieDescription}</p>
                  )}
                  <p>
                    {t('Note: Strictly necessary cookies are required for the website to work, so they are always active and cannot be turned off.')}
                  </p>
                </div>
              )}
            </div>
          )}

          {settings.contactUsUrl && (
            <p className="text-[11px] text-muted-foreground leading-snug">
              {settings.contactUsDescription}{' '}
              <a
                href={settings.contactUsUrl}
                className="text-primary hover:underline font-medium"
              >
                {t('Contact us')}
              </a>
            </p>
          )}

          {/* Compact Action Buttons */}
          <div className="space-y-2 pt-0.5">
            <Button
              size="sm"
              onClick={handleAcceptAll}
              className="w-full h-8 text-xs font-semibold"
            >
              {t('Accept All')}
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleAcceptSelected}
                className="h-8 text-xs"
              >
                {t('Accept Selected')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleReject}
                className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                {t('Reject')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
