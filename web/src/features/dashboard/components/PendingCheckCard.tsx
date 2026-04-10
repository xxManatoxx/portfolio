'use client';

import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { Link } from '@/i18n/navigation';

interface Props {
  count: number;
}

export function PendingCheckCard({ count }: Props) {
  const { theme } = useTheme();
  const t = useTranslations('dashboard.pendingCheck');

  if (count === 0) return null;

  return (
    <Link
      href="/resource_entries?status=planned&effective_date=past"
      className={`flex items-center justify-between rounded-lg p-4 transition-colors hover:opacity-90 ${theme.card}`}
    >
      <h3 className={`text-sm font-medium ${theme.accent}`}>{t('title')}</h3>
      <div className="flex items-center gap-1">
        <span className={`text-lg font-bold ${theme.accent}`}>{t('count', { count })}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-4 w-4 ${theme.accent}`}
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </Link>
  );
}
