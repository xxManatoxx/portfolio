'use client';

import { ItemType } from '@portfolio/api-contract';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';
import { useRouter } from '@/i18n/navigation';

interface FilterBarProps {
  itemType?: string;
}

export function FilterBar({ itemType }: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();
  const t = useTranslations('entries.filter');
  const tResourceEntries = useTranslations('entries');

  function handleItemTypeChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    const value = e.target.value;
    if (value) {
      params.set('item_type', value);
    } else {
      params.delete('item_type');
    }
    params.delete('page');
    router.push(`/resource_entries?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-2">
        <label htmlFor="filter-item-type" className={`text-sm ${theme.subtext}`}>
          {t('itemType')}
        </label>
        <select
          id="filter-item-type"
          value={itemType || ''}
          onChange={handleItemTypeChange}
          className={`rounded-md border border-white/20 bg-white/5 px-2 py-1 text-sm ${theme.text}`}
        >
          <option value="">{t('all')}</option>
          {Object.values(ItemType).map((type) => (
            <option key={type} value={type}>
              {tResourceEntries(`itemType.${type}`)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
