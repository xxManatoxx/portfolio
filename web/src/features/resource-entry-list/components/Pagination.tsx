'use client';

import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { useRouter } from '@/i18n/navigation';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

export function Pagination({ currentPage, totalPages }: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();
  const t = useTranslations('entries.pagination');

  if (totalPages <= 1) return null;

  function navigatePage(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (page === 1) {
      params.delete('page');
    } else {
      params.set('page', String(page));
    }
    router.push(`/resource_entries?${params.toString()}`);
  }

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;

  return (
    <div className="mt-4 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => navigatePage(currentPage - 1)}
        disabled={isFirst}
        className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
          isFirst ? 'cursor-not-allowed opacity-30' : 'hover:bg-white/10'
        } ${theme.subtext}`}
      >
        {t('prev')}
      </button>
      <span className={`text-sm ${theme.text}`}>
        {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => navigatePage(currentPage + 1)}
        disabled={isLast}
        className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
          isLast ? 'cursor-not-allowed opacity-30' : 'hover:bg-white/10'
        } ${theme.subtext}`}
      >
        {t('next')}
      </button>
    </div>
  );
}
