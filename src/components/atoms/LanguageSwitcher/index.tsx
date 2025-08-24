import * as React from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import classNames from 'classnames';

interface LanguageSwitcherProps {
    className?: string;
    variant?: 'dropdown' | 'buttons';
}

export default function LanguageSwitcher({ className, variant = 'dropdown' }: LanguageSwitcherProps) {
    const router = useRouter();
    const { t } = useTranslation('common');
    const [isOpen, setIsOpen] = React.useState(false);

    const currentLocale = router.locale || 'en';
    const locales = router.locales || ['en'];

    const languageNames = {
        en: t('language.en'),
        es: t('language.es'),
        fr: t('language.fr'),
        de: t('language.de'),
        it: t('language.it'),
        pt: t('language.pt'),
        ja: t('language.ja'),
        ko: t('language.ko'),
        zh: t('language.zh')
    };

    const handleLanguageChange = (locale: string) => {
        router.push(router.asPath, router.asPath, { locale });
        setIsOpen(false);
    };

    if (variant === 'buttons') {
        return (
            <div className={classNames('flex gap-2', className)}>
                {locales.map((locale) => (
                    <button
                        key={locale}
                        onClick={() => handleLanguageChange(locale)}
                        className={classNames(
                            'px-3 py-1 text-sm rounded border transition-colors',
                            currentLocale === locale
                                ? 'bg-primary text-white border-primary'
                                : 'bg-transparent text-gray-700 border-gray-300 hover:bg-gray-50'
                        )}
                    >
                        {languageNames[locale] || locale.toUpperCase()}
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div className={classNames('relative', className)}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors"
            >
                <span>{languageNames[currentLocale] || currentLocale.toUpperCase()}</span>
                <svg
                    className={classNames('w-4 h-4 transition-transform', isOpen && 'rotate-180')}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            
            {isOpen && (
                <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-300 rounded shadow-lg z-50">
                    {locales.map((locale) => (
                        <button
                            key={locale}
                            onClick={() => handleLanguageChange(locale)}
                            className={classNames(
                                'w-full px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors',
                                currentLocale === locale && 'bg-gray-100'
                            )}
                        >
                            {languageNames[locale] || locale.toUpperCase()}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}