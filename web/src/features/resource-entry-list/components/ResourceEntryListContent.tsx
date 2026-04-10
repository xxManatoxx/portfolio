'use client';

import type { GetApiV1ResourceEntriesParams } from '@portfolio/api-contract';
import { GetApiV1ResourceEntriesItemType, GetApiV1ResourceEntriesStatus, ItemSort, useGetApiV1ResourceEntries } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { Link } from '@/i18n/navigation';
import { getTodayJST } from '@/lib/date';
import { parseEnum } from '@/lib/parseSearchParam';

import { FilterBar } from './FilterBar';
import { MonthNavigator } from './MonthNavigator';
import { Pagination } from './Pagination';
import { ResourceEntryListEmptyState } from './ResourceEntryListEmptyState';
import { ResourceEntryRow } from './ResourceEntryRow';
import { SortSelect } from './SortSelect';

interface ResourceEntryListContentProps {
  month?: string;
  categoryId?: string;
  paymentMethodId?: string;
  allocationTagId?: string;
  itemType?: string;
  status?: string;
  sort?: string;
  page?: string;
}

const ENTRY_TYPE_VALUES = Object.values(GetApiV1ResourceEntriesItemType) as string[];
const ENTRY_STATUS_VALUES = Object.values(GetApiV1ResourceEntriesStatus) as string[];
const ENTRY_SORT_VALUES = Object.values(ItemSort) as string[];

function getCurrentMonth(): string {
  return getTodayJST().slice(0, 7);
}

export function ResourceEntryListContent({
  month,
  categoryId,
  paymentMethodId,
  allocationTagId,
  itemType,
  status,
  sort,
  page,
}: ResourceEntryListContentProps) {
  const { theme } = useTheme();
  const t = useTranslations('entries.list');
  const tCommon = useTranslations();
  const currentMonth = month || getCurrentMonth();

  const queryParams: GetApiV1ResourceEntriesParams = {
    month: currentMonth,
    category_id: categoryId,
    payment_method_id: paymentMethodId,
    allocation_tag_id: allocationTagId,
    item_type: parseEnum(itemType, ENTRY_TYPE_VALUES, undefined) as GetApiV1ResourceEntriesItemType,
    status: parseEnum(status, ENTRY_STATUS_VALUES, undefined) as GetApiV1ResourceEntriesStatus,
    sort: parseEnum(sort, ENTRY_SORT_VALUES, undefined) as ItemSort,
    page: page || '1',
  };

  const { data, isLoading, error } = useGetApiV1ResourceEntries(queryParams);

  if (isLoading) {
    return <ResourceEntryListSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <p className={theme.subtext}>
          {tCommon('error.loadFailed')}
        </p>
      </div>
    );
  }

  if (!data) return null;

  const hasResourceEntrys = data.items.length > 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className={`text-lg font-bold ${theme.text}`}>{t('title')}</h1>
        <div className="flex gap-2">
          <Link
            href="/items?action=new"
            className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            {t('new')}
          </Link>
        </div>
      </div>

      <MonthNavigator month={currentMonth} />

      <div className="mt-3 space-y-2">
        <FilterBar itemType={itemType} />
        <SortSelect
          value={parseEnum(sort, ENTRY_SORT_VALUES, 'effective_date_desc') as ItemSort}
        />
      </div>

      {hasResourceEntrys ? (
        <>
          {/* Mobile: カード形式 */}
          <div className="mt-4 space-y-2 md:hidden">
            {data.items.map((item) => (
              <ResourceEntryRow key={item.id} item={item} layout="mobile" />
            ))}
          </div>

          {/* PC: テーブル形式 */}
          <div className="mt-4 hidden md:block">
            <table className="w-full">
              <thead>
                <tr className={`border-b border-white/10 text-left text-sm ${theme.subtext}`}>
                  <th className="pb-2 font-medium">{t('headerEffectiveDate')}</th>
                  <th className="pb-2 font-medium">{t('headerResourceEntryName')}</th>
                  <th className="pb-2 font-medium">{t('headerCategory')}</th>
                  <th className="pb-2 font-medium">{t('headerPaymentMethod')}</th>
                  <th className="pb-2 font-medium">{t('headerStatus')}</th>
                  <th className="pb-2 text-right font-medium">{t('headerValue')}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <ResourceEntryRow key={item.id} item={item} layout="desktop" />
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={data.meta.current_page}
            totalPages={data.meta.total_pages}
          />
        </>
      ) : (
        <ResourceEntryListEmptyState />
      )}
    </div>
  );
}

function ResourceEntryListSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 px-4 py-6">
      <div className="h-8 w-32 animate-pulse rounded bg-white/10" />
      <div className="h-10 animate-pulse rounded-lg bg-white/10" />
      <div className="h-10 animate-pulse rounded-lg bg-white/10" />
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-white/10" />
        ))}
      </div>
    </div>
  );
}
