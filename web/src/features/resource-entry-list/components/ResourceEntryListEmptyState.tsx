'use client';

import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { Link } from '@/i18n/navigation';

export function ResourceEntryListEmptyState() {
  const { theme } = useTheme();
  const t = useTranslations('entries.list');

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <p className={`text-sm ${theme.subtext}`}>{t('empty')}</p>
      <Link
        href="/resource_entries?action=new"
        className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        {t('emptyAction')}
      </Link>
    </div>
  );
}
