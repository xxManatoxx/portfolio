import type { DashboardSummaryResponse } from '@portfolio/api-contract';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';

import jaCommon from '../../../../messages/ja/common.json';
import jaDashboard from '../../../../messages/ja/dashboard.json';
import { ThemeProvider } from '../../../components/providers/ThemeProvider';
import { server } from '../../../mocks/node';
import { DashboardContent } from '../components/DashboardContent';

const messages = { ...jaCommon, ...jaDashboard };

// ---------------------------------------------------------------------------
// テストデータ
// ---------------------------------------------------------------------------

const dashboardData: DashboardSummaryResponse = {
  current_month_balance_outlook: 1250000,
  balance_outlook_through_next_month: 1395000,
  current_month_outlook: 182000,
  next_month_outlook: 145000,
  yearly_outlook: 520000,
  pending_check_count: 3,
  current_month_supply: 350000,
  current_month_allocation: 168000,
  current_month_balance: 182000,
  category_allocations: [
    { category_id: 'cat-1', category_name: '住居', total_value: 80000 },
    { category_id: 'cat-2', category_name: 'Consumable Resource Cost', total_value: 45000 },
  ],
};

const emptyData: DashboardSummaryResponse = {
  current_month_balance_outlook: 0,
  balance_outlook_through_next_month: 0,
  current_month_outlook: 0,
  next_month_outlook: 0,
  yearly_outlook: 0,
  pending_check_count: 0,
  current_month_supply: 0,
  current_month_allocation: 0,
  current_month_balance: 0,
  category_allocations: [],
};

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

function renderWithProviders() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <NextIntlClientProvider locale="ja" messages={messages}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <DashboardContent />
        </ThemeProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
}

function mockDashboardApi(data: DashboardSummaryResponse) {
  server.use(
    http.get('*/api/v1/dashboard/summary', () => {
      return HttpResponse.json(data);
    }),
  );
}

// ===========================================================================
// DashboardContent
// ===========================================================================

describe('DashboardContent', () => {
  describe('データが存在する場合', () => {
    it('収支サマリー・カテゴリ別配分が表示される', async () => {
      mockDashboardApi(dashboardData);
      renderWithProviders();

      await expect(screen.findByText('当月')).resolves.toBeInTheDocument();
      expect(screen.getByText('当月のリソース需給サマリー')).toBeInTheDocument();
      expect(screen.getByText('区分別リソース配分（当月）')).toBeInTheDocument();
      expect(screen.getByText('住居')).toBeInTheDocument();
      expect(screen.getByText('Consumable Resource Cost')).toBeInTheDocument();
    });

    it('要承認実績カードが表示される', async () => {
      mockDashboardApi(dashboardData);
      renderWithProviders();

      await expect(screen.findByText('要承認実績')).resolves.toBeInTheDocument();
      expect(screen.getByText('3件')).toBeInTheDocument();
    });
  });

  describe('データが0件の場合', () => {
    it('ウェルカムメッセージが表示される', async () => {
      mockDashboardApi(emptyData);
      renderWithProviders();

      await expect(
        screen.findByText('ようこそ Ground Control へ'),
      ).resolves.toBeInTheDocument();
    });

    it('サマリーカードは表示されない', async () => {
      mockDashboardApi(emptyData);
      renderWithProviders();

      await expect(
        screen.findByText('ようこそ Ground Control へ'),
      ).resolves.toBeInTheDocument();

      expect(screen.queryByText('当月のリソース需給サマリー')).not.toBeInTheDocument();
      expect(screen.queryByText('区分別リソース配分（当月）')).not.toBeInTheDocument();
    });
  });

  describe('API エラーの場合', () => {
    it('エラーメッセージが表示される', async () => {
      server.use(
        http.get('*/api/v1/dashboard/summary', () => {
          return new HttpResponse(null, { status: 500 });
        }),
      );
      renderWithProviders();

      await expect(
        screen.findByText('データの読み込みに失敗しました。しばらくしてから再度お試しください。'),
      ).resolves.toBeInTheDocument();
    });
  });
});
