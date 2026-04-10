import { setRequestLocale } from 'next-intl/server';

import { SettingsContent } from '@/features/settings/components/SettingsContent';
import type { Locale } from '@/i18n/config';

interface SettingsPageProps {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function SettingsPage({ params: localeParams, searchParams }: SettingsPageProps) {
  const { locale } = await localeParams;
  setRequestLocale(locale);

  const params = await searchParams;
  const tab = params.tab === 'personal' ? 'personal' : 'project';

  return <SettingsContent defaultTab={tab} />;
}
