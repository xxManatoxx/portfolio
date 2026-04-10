'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { useTheme } from '@/hooks/useTheme';
import { type Locale, locales } from '@/i18n/config';
import { usePathname, useRouter } from '@/i18n/navigation';

export function LanguageSection() {
  const { theme } = useTheme();
  const t = useTranslations('settings.language');
  const currentLocale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleChange = (locale: Locale) => {
    if (locale === currentLocale) return;
    startTransition(() => {
      router.replace(pathname, { locale });
      toast.success(t('toast.changed'));
    });
  };

  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold ${theme.subtext}`}>{t('title')}</h2>
      <div className={`rounded-lg p-4 ${theme.card}`}>
        <p className={`mb-3 text-xs ${theme.subtext}`}>{t('currentLanguage')}</p>
        <div className="flex gap-2">
          {locales.map((locale) => (
            <button
              key={locale}
              onClick={() => handleChange(locale)}
              disabled={isPending}
              className={`rounded-lg px-4 py-2 text-sm transition-all ${
                locale === currentLocale
                  ? `ring-2 ring-white/60 ${theme.card} ${theme.text}`
                  : `${theme.card} ${theme.subtext} opacity-70 hover:opacity-100`
              }`}
            >
              {t(`locale.${locale}`)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
