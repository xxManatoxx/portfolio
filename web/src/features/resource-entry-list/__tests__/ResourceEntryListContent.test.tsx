import type { ItemListResponse } from '@portfolio/api-contract';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';

import jaCommon from '../../../../messages/ja/common.json';
import jaResourceEntries from '../../../../messages/ja/resource-entries.json';
import { ThemeProvider } from '../../../components/providers/ThemeProvider';
import { server } from '../../../mocks/node';
import { ResourceEntryListContent } from '../components/ResourceEntryListContent';

const messages = { ...jaCommon, ...jaResourceEntries };

// ---------------------------------------------------------------------------
// テストデータ
// ---------------------------------------------------------------------------

const itemsData: ItemListResponse = {
  items: [
    {
      id: 'item-001',
      name: '4月分のMain Performance Revenue',
      item_type: 'supply',
      value: 350000,
      entry_date: '2026-04-10',
      effective_date: '2026-04-10',
      status: 'planned',
      cancelled_at: null,
      category: { id: 'cat-001', name: 'Main Performance Revenue', icon: '' },
      payment_method: { id: 'pm-001', name: 'Direct Transfer', method_type: 'institutional_billing' },
      allocation_tag: null,
      member: null,
      item_group_id: 'grp-001',
    },
    {
      id: 'item-002',
      name: '4月分のOperational Fixed Cost',
      item_type: 'allocation',
      value: 80000,
      entry_date: '2026-04-03',
      effective_date: '2026-04-03',
      status: 'committed',
      cancelled_at: null,
      category: { id: 'cat-002', name: '住居', icon: '' },
      payment_method: { id: 'pm-001', name: 'Direct Transfer', method_type: 'institutional_billing' },
      allocation_tag: null,
      member: null,
      item_group_id: 'grp-002',
    },
  ],
  meta: {
    current_page: 1,
    per_page: 20,
    total_count: 2,
    total_pages: 1,
  },
};

const emptyItemsData: ItemListResponse = {
  items: [],
  meta: {
    current_page: 1,
    per_page: 20,
    total_count: 0,
    total_pages: 0,
  },
};

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

function renderWithProviders(props: Parameters<typeof ResourceEntryListContent>[0] = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <NextIntlClientProvider locale="ja" messages={messages}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ResourceEntryListContent month="2026-04" {...props} />
        </ThemeProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
}

function mockItemsApi(data: ItemListResponse) {
  server.use(
    http.get(/\/api\/v1\/resource-entries/, () => {
      return HttpResponse.json(data);
    }),
  );
}

// ===========================================================================
// ResourceEntryListContent
// ===========================================================================

describe('ResourceEntryListContent', () => {
  describe('データが存在する場合', () => {
    it('エントリ一覧が表示される', async () => {
      mockItemsApi(itemsData);
      renderWithProviders();

      // モバイル・デスクトップ両レイアウトに表示されるため getAllByText で検証
      await expect(screen.findByText(/リソース実績一覧/)).resolves.toBeInTheDocument();
      expect(screen.getAllByText('4月分のMain Performance Revenue').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('4月分のOperational Fixed Cost').length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('データが0件の場合', () => {
    it('空状態メッセージが表示される', async () => {
      mockItemsApi(emptyItemsData);
      renderWithProviders();

      await expect(
        screen.findByText(/まだ実績がありません/),
      ).resolves.toBeInTheDocument();
    });
  });
});
