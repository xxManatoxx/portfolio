'use client';

import { signOut } from 'firebase/auth';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { useTheme } from '@/hooks/useTheme';
import { useRouter } from '@/i18n/navigation';
import { getFirebaseAuth } from '@/lib/firebase';

export function AccountSection() {
  const { theme } = useTheme();
  const router = useRouter();
  const t = useTranslations('settings.account');
  const [isConfirming, setIsConfirming] = useState(false);

  const handleLogout = async () => {
    try {
      const auth = getFirebaseAuth();
      await signOut(auth);
      toast.success(t('toast.loggedOut'));
      router.push('/login');
    } catch {
      toast.error(t('toast.logoutFailed'));
    }
  };

  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold ${theme.subtext}`}>{t('title')}</h2>
      <div className={`divide-y divide-white/10 rounded-lg ${theme.card}`}>
        <button
          onClick={() => router.push('/project-select')}
          className={`flex w-full items-center justify-between p-4 text-left transition-colors hover:opacity-80 ${theme.text}`}
        >
          <span>{t('switchProject')}</span>
          <span className={theme.subtext}>{'>'}</span>
        </button>
        <div className="p-4">
          {isConfirming ? (
            <div className="flex items-center gap-4">
              <p className={`text-sm ${theme.text}`}>{t('logoutConfirm')}</p>
              <button
                onClick={handleLogout}
                className="text-sm text-red-400"
              >
                {t('yes')}
              </button>
              <button
                onClick={() => setIsConfirming(false)}
                className={`text-sm ${theme.subtext}`}
              >
                {t('no')}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsConfirming(true)}
              className={`text-sm ${theme.text}`}
            >
              {t('logout')}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
