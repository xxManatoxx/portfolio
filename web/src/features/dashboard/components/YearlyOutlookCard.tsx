'use client';

import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';

import { formatSignedCurrency } from '../utils/format';

interface Props {
  yearlyOutlook: number;
}

export function YearlyOutlookCard({ yearlyOutlook }: Props) {
  const { theme } = useTheme();
  const t = useTranslations('dashboard.outlook');

  return (
    <div className={`rounded-lg p-4 ${theme.card}`}>
      <div className="flex items-center justify-between">
        <h3 className={`text-sm font-medium ${theme.subtext}`}>{t('yearly')}</h3>
        <p className={`text-lg font-bold ${yearlyOutlook >= 0 ? theme.text : theme.negative}`}>
          {formatSignedCurrency(yearlyOutlook)}
        </p>
      </div>
    </div>
  );
}
