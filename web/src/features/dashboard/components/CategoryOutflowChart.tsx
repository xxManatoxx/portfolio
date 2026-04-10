'use client';

import type { CategoryAllocation } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { useTheme } from '@/hooks/useTheme';

import { aggregateCategoryAllocations, OTHER_CATEGORY_KEY } from '../utils/aggregateCategoryOutflows';
import { formatCurrency } from '../utils/format';

const STROKE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#f43f5e', '#a1a1aa'] as const;

const DOT_COLORS = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-zinc-400',
];

interface Props {
  categoryOutflows: CategoryAllocation[];
}

export function CategoryOutflowChart({ categoryOutflows }: Props) {
  const { theme } = useTheme();
  const t = useTranslations('dashboard.category');

  if (categoryOutflows.length === 0) return null;

  const { displayItems, totalValue } = aggregateCategoryAllocations(categoryOutflows);

  return (
    <div className={`rounded-lg p-4 ${theme.card}`}>
      <h3 className={`mb-4 text-sm font-medium ${theme.subtext}`}>{t('title')}</h3>

      <div className="flex items-center gap-6">
        <DonutChart items={displayItems} totalValue={totalValue} />
        <Legend items={displayItems} totalValue={totalValue} />
      </div>
    </div>
  );
}

interface SegmentData {
  categoryId: string;
  stroke: string;
  dashLength: number;
  dashOffset: number;
  circumference: number;
}

function DonutChart({ items, totalValue }: { items: CategoryAllocation[]; totalValue: number }) {
  const size = 120;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments: SegmentData[] = useMemo(() => {
    const offsets = items.reduce<number[]>((acc, _item, i) => {
      const prev = i === 0 ? 0 : acc[i - 1]! + (totalValue > 0 ? items[i - 1]!.total_value / totalValue : 0);
      acc.push(prev);
      return acc;
    }, []);

    return items.map((item, i) => {
      const percentage = totalValue > 0 ? item.total_value / totalValue : 0;
      return {
        categoryId: item.category_id,
        stroke: STROKE_COLORS[i] ?? STROKE_COLORS[4],
        dashLength: circumference * percentage,
        dashOffset: circumference * (offsets[i] ?? 0),
        circumference,
      };
    });
  }, [items, totalValue, circumference]);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0">
      {segments.map((seg) => (
        <circle
          key={seg.categoryId}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={seg.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={`${seg.dashLength} ${seg.circumference - seg.dashLength}`}
          strokeDashoffset={-seg.dashOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      ))}
    </svg>
  );
}

function Legend({ items, totalValue }: { items: CategoryAllocation[]; totalValue: number }) {
  const { theme } = useTheme();
  const t = useTranslations('dashboard.category');

  return (
    <ul className="flex-1 space-y-2">
      {items.map((item, i) => {
        const percentage = totalValue > 0 ? Math.round((item.total_value / totalValue) * 100) : 0;
        const displayName = item.category_name === OTHER_CATEGORY_KEY ? t('other') : item.category_name;
        return (
          <li key={item.category_id} className="flex items-center gap-2 text-sm">
            <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${DOT_COLORS[i] ?? DOT_COLORS[4]}`} />
            <span className={theme.text}>{displayName}</span>
            <span className={`ml-auto whitespace-nowrap ${theme.subtext}`}>
              {formatCurrency(item.total_value)} {percentage}%
            </span>
          </li>
        );
      })}
    </ul>
  );
}
