import { useState } from 'react';
import { cn } from '@/lib/utils';

const emojiFlag = (countryCode: string): string =>
    String.fromCodePoint(...countryCode.toUpperCase().split('').map((char) => 127397 + char.charCodeAt(0)));

interface CountryFlagProps {
    countryCode: string;
    className?: string;
}

/**
 * Country flag image. Emoji flags are not rendered on Windows, so an image is used
 * and the emoji is kept only as a fallback if the image cannot be loaded.
 */
export function CountryFlag({ countryCode, className }: CountryFlagProps) {
    const [failed, setFailed] = useState(false);
    const code = (countryCode || '').toLowerCase();

    if (!code || failed) {
        return <span className={cn('inline-block w-5 text-center leading-none', className)}>{code ? emojiFlag(code) : '🌐'}</span>;
    }

    return (
        <img
            src={`https://flagcdn.com/w40/${code}.png`}
            srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
            alt={countryCode}
            width={20}
            height={15}
            loading="lazy"
            onError={() => setFailed(true)}
            className={cn('inline-block h-[15px] w-5 shrink-0 rounded-[2px] object-cover shadow-sm ring-1 ring-black/10', className)}
        />
    );
}
