'use client';

import {
  getGetApiV1UserSettingsQueryKey,
  usePatchApiV1UserSettings,
} from '@portfolio/api-contract';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { useTheme } from '@/hooks/useTheme';
import { type ThemeKey, THEMES } from '@/lib/themes';

export function ThemeSection() {
  const { theme, themeKey, setThemeKey } = useTheme();
  const t = useTranslations('settings.theme');
  const tTheme = useTranslations('theme');
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold ${theme.subtext}`}>{t('title')}</h2>
      <div className={`rounded-lg p-4 ${theme.card}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-xs ${theme.subtext}`}>{t('currentTheme')}</p>
            <p className={`text-base ${theme.text}`}>{tTheme(THEMES[themeKey].labelKey)}</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className={`text-sm ${theme.accent}`}
          >
            {t('change')}
          </button>
        </div>
      </div>
      {isModalOpen && (
        <ThemeSelectModal
          currentThemeKey={themeKey}
          onSelect={setThemeKey}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </section>
  );
}

function ThemeSelectModal({
  currentThemeKey,
  onSelect,
  onClose,
}: {
  currentThemeKey: ThemeKey;
  onSelect: (key: ThemeKey) => void;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  const t = useTranslations('settings.theme');
  const tAction = useTranslations('action');
  const tTheme = useTranslations('theme');
  const [previewKey, setPreviewKey] = useState<ThemeKey>(currentThemeKey);

  const { mutate, isPending } = usePatchApiV1UserSettings({
    mutation: {
      onSuccess: () => {
        onSelect(previewKey);
        toast.success(t('toast.changed'));
        queryClient.invalidateQueries({ queryKey: getGetApiV1UserSettingsQueryKey() });
        onClose();
      },
      onError: () => {
        toast.error(t('toast.changeFailed'));
      },
    },
  });

  const handleSave = () => {
    // API の theme enum と FE の ThemeKey が一致する場合のみ保存
    mutate({ data: { theme: previewKey as Parameters<typeof mutate>[0]['data']['theme'] } });
  };

  const handleCancel = () => {
    onSelect(currentThemeKey);
    onClose();
  };

  const themeEntries = Object.entries(THEMES) as [ThemeKey, (typeof THEMES)[ThemeKey]][];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={handleCancel} aria-hidden="true" />
      <div
        className={`relative z-10 w-full max-w-lg rounded-lg p-6 ${theme.card}`}
        role="dialog"
        aria-modal="true"
        aria-label={t('selectModalLabel')}
      >
        <h3 className={`mb-4 text-lg font-bold ${theme.text}`}>{t('selectModalTitle')}</h3>
        <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {themeEntries.map(([key, themeConfig]) => (
            <button
              key={key}
              onClick={() => {
                setPreviewKey(key);
                onSelect(key);
              }}
              className={`rounded-lg p-3 text-center text-xs transition-all ${key === previewKey
                  ? `ring-2 ring-white/60 ${themeConfig.card}`
                  : `${themeConfig.card} opacity-70 hover:opacity-100`
                }`}
            >
              <div className={`h-6 w-full rounded ${themeConfig.bg}`} />
              <p className={`mt-1 ${themeConfig.text}`}>{tTheme(themeConfig.labelKey)}</p>
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={handleCancel} className={`px-4 py-2 text-sm ${theme.subtext}`}>
            {tAction('cancel')}
          </button>
          <button
            onClick={handleSave}
            disabled={isPending}
            className={`px-4 py-2 text-sm ${theme.accent}`}
          >
            {isPending ? tAction('saving') : tAction('save')}
          </button>
        </div>
      </div>
    </div>
  );
}
