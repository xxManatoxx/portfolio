import { setRequestLocale } from 'next-intl/server';

import { DashboardContent } from '@/features/dashboard/components/DashboardContent';
import { ResourceEntryModal } from '@/features/resource-entries/components/ResourceEntryModal';
import type { Locale } from '@/i18n/config';
import { resolveModalState } from '@/lib/resolveModalState';

interface HomeProps {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ action?: string; date?: string; item?: string; edit?: string }>;
}

export default async function Home({ params: localeParams, searchParams }: HomeProps) {
  const { locale } = await localeParams;
  setRequestLocale(locale);

  const params = await searchParams;
  const { isOpen, mode, itemGroupId, defaultDate } = resolveModalState(params);

  return (
    <>
      <DashboardContent />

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
