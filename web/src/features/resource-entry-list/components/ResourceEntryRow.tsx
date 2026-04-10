'use client';

import type { ItemSummary } from '@portfolio/api-contract';
import { useLocale, useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { Link, useRouter } from '@/i18n/navigation';
import { formatDay } from '@/lib/date';

interface ResourceEntryRowProps {
  item: ItemSummary;
  layout: 'mobile' | 'desktop';
}

function formatValue(value: number, itemType: string, locale: string): string {
  const sign = itemType === 'supply' ? '+' : '-';
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(value);
  return `${sign}${formatted}`;
}

export function ResourceEntryRow({ item, layout }: ResourceEntryRowProps) {
  const { theme } = useTheme();
  const router = useRouter();
  const locale = useLocale();
  const tEntries = useTranslations('entries');
  const isCancelled = item.cancelled_at != null;
  const valueColor = item.item_type === 'supply' ? 'text-blue-400' : 'text-red-400';
  const cancelledStyle = isCancelled ? 'line-through opacity-50' : '';
  const statusLabel = item.status ? tEntries(`itemStatus.${item.status}`) : '';

  const href = `/items?item=${item.item_group_id}`;

  if (layout === 'mobile') {
    return (
      <Link
        href={href}
        className={`block rounded-lg p-3 transition-colors hover:bg-white/5 ${theme.card} ${cancelledStyle}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            {item.category?.icon && (
              <span className="text-sm">{item.category.icon}</span>
            )}
            <span className={`truncate text-sm font-medium ${theme.text}`}>
              {item.name}
            </span>
            <span className={`text-xs ${theme.subtext}`}>
              {item.category?.name}
            </span>
          </div>
          <span className={`whitespace-nowrap text-sm font-semibold ${valueColor}`}>
            {formatValue(item.value, item.item_type, locale)}
          </span>
        </div>
        <div className={`mt-1 flex items-center gap-3 text-xs ${theme.subtext}`}>
          <span>{formatDay(item.effective_date, locale)}</span>
          <span className="rounded bg-white/10 px-1.5 py-0.5">{statusLabel}</span>
          {item.payment_method && <span>{item.payment_method.name}</span>}
        </div>
      </Link>
    );
  }

  return (
    <tr
      className={`cursor-pointer border-b border-white/5 transition-colors hover:bg-white/5 ${cancelledStyle}`}
      onClick={() => { router.push(href); }}
    >
      <td className={`py-3 text-sm ${theme.subtext}`}>
        {formatDay(item.effective_date, locale)}
      </td>
      <td className={`py-3 text-sm ${theme.text}`}>
        {item.name}
      </td>
      <td className={`py-3 text-sm ${theme.subtext}`}>
        {item.category?.icon && <span className="mr-1">{item.category.icon}</span>}
        {item.category?.name}
      </td>
      <td className={`py-3 text-sm ${theme.subtext}`}>
        {item.payment_method?.name ?? '-'}
      </td>
      <td className="py-3">
        <span className={`rounded bg-white/10 px-1.5 py-0.5 text-xs ${theme.subtext}`}>
          {statusLabel}
        </span>
      </td>
      <td className={`py-3 text-right text-sm font-semibold ${valueColor}`}>
        {formatValue(item.value, item.item_type, locale)}
      </td>
    </tr>
  );
}
