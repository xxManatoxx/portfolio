import { setRequestLocale } from 'next-intl/server';

import { ResourceEntryModal } from '@/features/resource-entries/components/ResourceEntryModal';
import { ResourceEntryListContent } from '@/features/resource-entry-list/components/ResourceEntryListContent';
import type { Locale } from '@/i18n/config';
import { resolveModalState } from '@/lib/resolveModalState';

interface ResourceEntriesPageProps {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{
    month?: string;
    category_id?: string;
    payment_method_id?: string;
    allocation_label_id?: string;
    item_type?: string;
    status?: string;
    sort?: string;
    page?: string;
    action?: string;
    item?: string;
    edit?: string;
    date?: string;
  }>;
}

export default async function ResourceEntriesPage({ params: localeParams, searchParams }: ResourceEntriesPageProps) {
  const { locale } = await localeParams;
  setRequestLocale(locale);

  const params = await searchParams;
  const { isOpen, mode, itemGroupId, defaultDate } = resolveModalState(params);

  return (
    <>
      <ResourceEntryListContent
        month={params.month}
        categoryId={params.category_id}
        paymentMethodId={params.payment_method_id}
        allocationTagId={params.allocation_label_id}
        itemType={params.item_type}
        status={params.status}
        sort={params.sort}
        page={params.page}
      />

      {isOpen && (
        <ResourceEntryModal
          mode={mode}
          itemGroupId={itemGroupId}
          defaultDate={defaultDate}
        />
      )}
    </>
  );
}
