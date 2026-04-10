'use client';

import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

import { useTheme } from '@/hooks/useTheme';
import { useRouter } from '@/i18n/navigation';

import { PersonalSettingsTab } from './PersonalSettingsTab';
import { ProjectSettingsTab } from './ProjectSettingsTab';

type TabKey = 'project' | 'personal';

interface SettingsContentProps {
  defaultTab: TabKey;
}

export function SettingsContent({ defaultTab }: SettingsContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();
  const t = useTranslations('settings');
  const tAction = useTranslations('action');

  const currentTab = (searchParams.get('tab') as TabKey) || defaultTab;

  const switchTab = useCallback(
    (tab: TabKey) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('tab', tab);
      router.replace(`/settings?${params.toString()}`);
    },
    [router, searchParams],
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6">
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => router.push('/')}
          className={`${theme.subtext} hover:${theme.text} transition-colors`}
          aria-label={t('backToHome')}
        >
          {tAction('back')}
        </button>
        <h1 className={`text-xl font-bold ${theme.text}`}>{t('title')}</h1>
      </div>

      <div className="mb-6 flex gap-2" role="tablist" aria-label={t('tabLabel')}>
        <TabButton
          id="tab-project"
          panelId="panel-project"
          label={t('tabs.project')}
          isActive={currentTab === 'project'}
          onClick={() => switchTab('project')}
          theme={theme}
        />
        <TabButton
          id="tab-personal"
          panelId="panel-personal"
          label={t('tabs.personal')}
          isActive={currentTab === 'personal'}
          onClick={() => switchTab('personal')}
          theme={theme}
        />
      </div>

      <div
        role="tabpanel"
        id={currentTab === 'project' ? 'panel-project' : 'panel-personal'}
        aria-labelledby={currentTab === 'project' ? 'tab-project' : 'tab-personal'}
      >
        {currentTab === 'project' ? <ProjectSettingsTab /> : <PersonalSettingsTab />}
      </div>
    </div>
  );
}

function TabButton({
  id,
  panelId,
  label,
  isActive,
  onClick,
  theme,
}: {
  id: string;
  panelId: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
  theme: { card: string; text: string; subtext: string; accent: string };
}) {
  return (
    <button
      id={id}
      role="tab"
      aria-selected={isActive}
      aria-controls={panelId}
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        isActive ? `${theme.card} ${theme.text}` : `${theme.subtext} hover:${theme.text}`
      }`}
    >
      {label}
    </button>
  );
}
