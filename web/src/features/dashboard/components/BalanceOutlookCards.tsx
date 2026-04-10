'use client';

import type { DashboardSummaryResponse } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';

import { formatCurrency, formatSignedCurrency } from '../utils/format';

interface Props {
  data: DashboardSummaryResponse;
}

export function BalanceOutlookCards({ data }: Props) {
  const t = useTranslations('dashboard.outlook');

  return (
    <div className="grid grid-cols-2 gap-3">
      <OutlookCard
        label={t('currentMonth')}
        balanceOutlook={data.current_month_balance_outlook}
        monthlyFlow={data.current_month_outlook}
      />
      <OutlookCard
        label={t('nextMonth')}
        balanceOutlook={data.balance_outlook_through_next_month}
        monthlyFlow={data.next_month_outlook}
      />
    </div>
  );
}

function OutlookCard({
  label,
  balanceOutlook,
  monthlyFlow,
}: {
  label: string;
  balanceOutlook: number;
  monthlyFlow: number;
}) {
  const { theme } = useTheme();
  const t = useTranslations('dashboard.outlook');

  return (
    <div className={`rounded-lg p-4 ${theme.card}`}>
      <h3 className={`text-sm font-medium ${theme.subtext}`}>{label}</h3>
      <p className={`mt-2 text-2xl font-bold ${theme.text}`}>
        {formatCurrency(balanceOutlook)}
      </p>
      <p className={`mt-1 text-xs ${theme.subtext}`}>
        {t('balanceOutlook')}
      </p>
      <p className={`mt-3 text-sm font-medium ${monthlyFlow >= 0 ? theme.accent : theme.negative}`}>
        {t('monthlyFlow', { value: formatSignedCurrency(monthlyFlow) })}
      </p>
    </div>
  );
}
