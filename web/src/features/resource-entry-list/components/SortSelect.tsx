'use client';

import { type ItemSort, ItemSort as ItemSortEnum } from '@portfolio/api-contract';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { useRouter } from '@/i18n/navigation';

interface SortSelectProps {
  value: ItemSort;
}

export function SortSelect({ value }: SortSelectProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();
  const t = useTranslations('entries.filter');
  const tResourceEntries = useTranslations('entries');

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    const newSort = e.target.value;
    if (newSort === 'effective_date_desc') {
      params.delete('sort');
    } else {
      params.set('sort', newSort);
    }
    params.delete('page');
    router.push(`/resource_entries?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="item-sort" className={`text-sm ${theme.subtext}`}>
        {t('sort')}
      </label>
      <select
        id="item-sort"
        value={value}
        onChange={handleChange}
        className={`rounded-md border border-white/20 bg-white/5 px-2 py-1 text-sm ${theme.text}`}
      >
        {Object.values(ItemSortEnum).map((sortKey) => (
          <option key={sortKey} value={sortKey}>
            {tResourceEntries(`sortLabel.${sortKey}`)}
          </option>
        ))}
      </select>
    </div>
  );
}
