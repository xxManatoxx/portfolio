'use client';

import { ReactNode, useEffect, useState } from 'react';

export function MSWProvider({ children }: { children: ReactNode }) {
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    const initMSW = async () => {
      if (process.env.NEXT_PUBLIC_API_MOCK === 'true') {
        try {
          const { worker } = await import('@/mocks/browser');
          await worker.start({
            onUnhandledRequest: 'bypass',
          });
        } catch {
          // Service Worker が利用不可な環境（テスト等）では無視して続行
        }
      }
      setMswReady(true);
    };

    if (!mswReady) {
      initMSW();
    }
  }, [mswReady]);

  if (process.env.NEXT_PUBLIC_API_MOCK === 'true' && !mswReady) {
    return null; // Or a loading spinner
  }

  return <>{children}</>;
}
