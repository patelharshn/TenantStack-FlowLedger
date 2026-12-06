import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface LoadingAnimationProps {
    label?: string;
    sublabel?: string;
    fullScreen?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

/**
 * 3D Folding Cube loading animation in the brand (theme) colour.
 */
export function LoadingAnimation({
    label,
    sublabel,
    fullScreen = false,
    size = 'md',
}: LoadingAnimationProps) {
    const dimension = {
        sm: 'w-6 h-6',
        md: 'w-9 h-9',
        lg: 'w-12 h-12',
    }[size];

    const content = (
        <div className="flex flex-col items-center justify-center text-center">
            <div
                className={`sk-folding-cube ${dimension}`}
                role="status"
                aria-label={label || 'Loading'}
            >
                <div className="sk-cube1 sk-cube" />
                <div className="sk-cube2 sk-cube" />
                <div className="sk-cube4 sk-cube" />
                <div className="sk-cube3 sk-cube" />
            </div>
            {label && (
                <p className="mt-4 text-sm font-semibold text-foreground">{label}</p>
            )}
            {sublabel && (
                <p className="mt-1 text-xs text-muted-foreground">{sublabel}</p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="min-h-screen bg-muted/50 flex items-center justify-center p-4">
                <div className="bg-card border border-border rounded-2xl px-9 py-8 shadow-sm">
                    {content}
                </div>
            </div>
        );
    }

    return content;
}

interface SetupLoadingOverlayProps {
    title: string;
    description?: string;
    steps?: string[];
}

/**
 * White-label installation/update overlay with Folding Cube loader,
 * animated progress bar, and live step ticker.
 */
export function SetupLoadingOverlay({
    title,
    description,
    steps,
}: SetupLoadingOverlayProps) {
    const { t } = useTranslation();
    const [activeStep, setActiveStep] = useState(0);

    const tickerSteps =
        steps && steps.length > 0
            ? steps
            : [
                  t('Verifying configuration...'),
                  t('Preparing system resources...'),
                  t('Applying changes...'),
              ];

    useEffect(() => {
        if (tickerSteps.length <= 1) return;
        const interval = setInterval(() => {
            setActiveStep((prev) => (prev + 1) % tickerSteps.length);
        }, 1800);
        return () => clearInterval(interval);
    }, [tickerSteps.length]);

    return (
        <div className="fixed inset-0 bg-foreground/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-xl overflow-hidden animate-setup-enter">
                {/* Animated Progress Track */}
                <div className="h-1.5 w-full bg-muted overflow-hidden">
                    <div className="h-full w-2/5 bg-primary animate-setup-progress rounded-e" />
                </div>

                <div className="p-8 text-center">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 border border-primary/60">
                        <LoadingAnimation size="md" />
                    </div>

                    <h3 className="text-lg font-bold text-foreground">{title}</h3>
                    {description && (
                        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
                    )}

                    {/* Live Step Ticker */}
                    <div className="mt-5 rounded-lg bg-muted/60 border border-border px-4 py-2.5 flex items-center justify-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-primary animate-pulse shrink-0" />
                        <span className="text-xs font-medium text-foreground">
                            {tickerSteps[activeStep]}
                        </span>
                    </div>

                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                        <span>{t('Please do not close or refresh this window')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
