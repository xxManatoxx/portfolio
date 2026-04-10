'use client';

import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';

import { formatCurrency, formatSignedCurrency } from '../utils/format';

interface Props {
  supply: number;
  allocation: number;
  balance: number;
}

export function InflowOutflowSummary({ supply, allocation, balance }: Props) {
  const { theme } = useTheme();
  const t = useTranslations('dashboard.summary');
  const maxValue = Math.max(supply, allocation, 1);

  return (
    <div className={`rounded-lg p-4 ${theme.card}`}>
      <h3 className={`mb-4 text-sm font-medium ${theme.subtext}`}>{t('title')}</h3>

      <div className="space-y-3">
        <BarRow label={t('supply')} value={supply} maxValue={maxValue} colorClass="bg-emerald-500" />
        <BarRow label={t('allocation')} value={allocation} maxValue={maxValue} colorClass="bg-red-400" />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
        <span className={`text-sm ${theme.subtext}`}>{t('balance')}</span>
        <span className={`text-base font-bold ${balance >= 0 ? theme.accent : theme.negative}`}>
          {formatSignedCurrency(balance)}
        </span>
      </div>
    </div>
  );
}

function BarRow({
  label,
  value,
  maxValue,
  colorClass,
}: {
  label: string;
  value: number;
  maxValue: number;
  colorClass: string;
}) {
  const { theme } = useTheme();
  const widthPercent = maxValue > 0 ? (value / maxValue) * 100 : 0;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className={theme.subtext}>{label}</span>
        <span className={`font-medium ${theme.text}`}>{formatCurrency(value)}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${colorClass} transition-all`}
          style={{ width: `${widthPercent}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={maxValue}
          aria-label={`${label} ${formatCurrency(value)}`}
        />
      </div>
    </div>
  );
}
