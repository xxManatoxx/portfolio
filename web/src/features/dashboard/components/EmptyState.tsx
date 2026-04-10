'use client';

import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { Link } from '@/i18n/navigation';

export function EmptyState() {
  const { theme } = useTheme();
  const t = useTranslations('dashboard.empty');

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <div>
        <h2 className={`text-2xl font-semibold ${theme.text}`}>
          {t('welcome')}
        </h2>
        <p className={`mt-3 ${theme.subtext}`}>
          {t('prompt')}
        </p>
        <p className={`whitespace-pre-line ${theme.subtext}`}>
          {t('description')}
        </p>
      </div>
      <Link
        href="/?action=new"
        className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
        </svg>
        {t('cta')}
      </Link>
    </div>
  );
}
