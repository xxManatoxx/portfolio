'use client';

import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { Link } from '@/i18n/navigation';

const MENU_KEYS = [
  { key: 'categories' as const, href: '/categories' },
  { key: 'allocationTags' as const, href: '/allocation-tags' },
  { key: 'paymentMethods' as const, href: '/payment-methods' },
  { key: 'activityLog' as const, href: '/activity-log' },
] as const;

export function SettingsMenuSection() {
  const { theme } = useTheme();
  const t = useTranslations('settings.menu');

  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold ${theme.subtext}`}>{t('title')}</h2>
      <div className={`divide-y divide-white/10 rounded-lg ${theme.card}`}>
        {MENU_KEYS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center justify-between p-4 transition-colors hover:opacity-80 ${theme.text}`}
          >
            <span>{t(item.key)}</span>
            <span className={theme.subtext}>{'>'}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
