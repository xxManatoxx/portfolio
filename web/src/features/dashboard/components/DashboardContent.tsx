'use client';

import { useGetApiV1DashboardSummary } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';

import { BalanceOutlookCards } from './BalanceOutlookCards';
import { CategoryOutflowChart } from './CategoryOutflowChart';
import { EmptyState } from './EmptyState';
import { InflowOutflowSummary } from './InflowOutflowSummary';
import { PendingCheckCard } from './PendingCheckCard';
import { YearlyOutlookCard } from './YearlyOutlookCard';

export function DashboardContent() {
  const { data, isLoading, error } = useGetApiV1DashboardSummary();
  const { theme } = useTheme();
  const t = useTranslations();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <p className={theme.subtext}>
          {t('error.loadFailed')}
        </p>
      </div>
    );
  }

  if (!data) return null;

  const hasResourceEntries =
    data.current_month_supply > 0 ||
    data.current_month_allocation > 0 ||
    data.pending_check_count > 0 ||
    data.yearly_outlook !== 0;

  if (!hasResourceEntries) {
    return <EmptyState />;
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
      <BalanceOutlookCards data={data} />
      <YearlyOutlookCard yearlyOutlook={data.yearly_outlook} />
      <PendingCheckCard count={data.pending_check_count} />
      <InflowOutflowSummary
        supply={data.current_month_supply}
        allocation={data.current_month_allocation}
        balance={data.current_month_balance}
      />
      <CategoryOutflowChart categoryOutflows={data.category_allocations} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="h-36 animate-pulse rounded-lg bg-white/10" />
        <div className="h-36 animate-pulse rounded-lg bg-white/10" />
      </div>
      <div className="h-14 animate-pulse rounded-lg bg-white/10" />
      <div className="h-14 animate-pulse rounded-lg bg-white/10" />
      <div className="h-40 animate-pulse rounded-lg bg-white/10" />
      <div className="h-48 animate-pulse rounded-lg bg-white/10" />
    </div>
  );
}
