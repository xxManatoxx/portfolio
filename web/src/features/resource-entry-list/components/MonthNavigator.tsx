'use client';

import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { useRouter } from '@/i18n/navigation';
import { formatMonth, shiftMonth } from '@/lib/date';

interface MonthNavigatorProps {
  month: string; // yyyy-MM
}

export function MonthNavigator({ month }: MonthNavigatorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();
  const locale = useLocale();
  const t = useTranslations('entries.pagination');

  function navigateMonth(delta: number) {
    const newMonth = shiftMonth(month, delta);
    const params = new URLSearchParams(searchParams.toString());
    params.set('month', newMonth);
    params.delete('page');
    router.push(`/resource_entries?${params.toString()}`);
  }

  return (
    <div className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => navigateMonth(-1)}
        className={`rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-white/10 ${theme.subtext}`}
        aria-label={t('prevMonth')}
      >
        &lt;
      </button>
      <span className={`min-w-[8rem] text-center text-base font-semibold ${theme.text}`}>
        {formatMonth(month, locale)}
      </span>
      <button
        type="button"
        onClick={() => navigateMonth(1)}
        className={`rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-white/10 ${theme.subtext}`}
        aria-label={t('nextMonth')}
      >
        &gt;
      </button>
    </div>
  );
}
