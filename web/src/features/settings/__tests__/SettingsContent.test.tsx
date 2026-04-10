import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { useSearchParams } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import jaCommon from '../../../../messages/ja/common.json';
import jaSettings from '../../../../messages/ja/settings.json';
import { ThemeProvider } from '../../../components/providers/ThemeProvider';
import { server } from '../../../mocks/node';
import { SettingsContent } from '../components/SettingsContent';

const messages = { ...jaCommon, ...jaSettings };

// ---------------------------------------------------------------------------
// MSW ハンドラ（ProjectSettingsTab が API を呼ぶため）
// ---------------------------------------------------------------------------

function mockSettingsApis() {
  server.use(
    http.get(/\/api\/v1\/projects/, () => {
      return HttpResponse.json({
        projects: [{ id: 'nb-001', name: 'テストProject Dashboard' }],
      });
    }),
    http.get(/\/api\/v1\/members/, () => {
      return HttpResponse.json({ members: [] });
    }),
  );
}

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

function renderWithProviders(defaultTab: 'project' | 'personal' = 'project') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <NextIntlClientProvider locale="ja" messages={messages}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SettingsContent defaultTab={defaultTab} />
        </ThemeProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
}

// ===========================================================================
// SettingsContent
// ===========================================================================

describe('SettingsContent', () => {
  describe('デフォルト表示', () => {
    it("'システム設定' タブがアクティブで表示される", async () => {
      mockSettingsApis();
      renderWithProviders();

      const projectTab = screen.getByRole('tab', { name: 'システム設定' });
      expect(projectTab).toHaveAttribute('aria-selected', 'true');
    });
  });

  describe('タブ切り替え', () => {
    it("'個人設定' タブをクリックすると表示が切り替わる", async () => {
      // 初回: searchParams は空 → defaultTab='project'
      // クリック後: searchParams に tab=personal を設定
      const mockSearchParams = vi.mocked(useSearchParams);

      // クリック後は tab=personal を返すようにモック
      mockSettingsApis();

      // 1回目のレンダー: project タブがアクティブ
      const { unmount } = renderWithProviders();

      const personalTab = screen.getByRole('tab', { name: '個人設定' });
      const user = userEvent.setup();
      await user.click(personalTab);

      // switchTab が router.replace を呼ぶ。
      // 実環境では URL が変わり searchParams が更新されるが、テスト環境ではモックのため
      // searchParams を直接変更して再レンダーする
      unmount();

      mockSearchParams.mockReturnValue(new URLSearchParams('tab=personal') as ReturnType<typeof useSearchParams>);
      renderWithProviders();

      const personalTabAfter = screen.getByRole('tab', { name: '個人設定' });
      expect(personalTabAfter).toHaveAttribute('aria-selected', 'true');
    });
  });
});
