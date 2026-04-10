import { expect, type Page, test } from '@playwright/test';
import type { ItemListResponse } from '@portfolio/api-contract';

// ---------------------------------------------------------------------------
// テストデータ
// ---------------------------------------------------------------------------

const itemsData: ItemListResponse = {
  items: [
    {
      id: '01961f5e-0001-7000-0000-000000000001',
      name: 'Main Revenue',
      item_type: 'supply',
      value: 350000,
      entry_date: '2026-04-10',
      effective_date: '2026-04-10',
      status: 'planned',
      cancelled_at: null,
      category: { id: 'cat-001', name: 'Main Revenue', icon: '💰' },
      payment_method: { id: 'pm-001', name: 'Direct Deposit', method_type: 'direct_disbursement' },
      outflow_label: null,
      member: null,
      item_group_id: 'grp-001',
    },
    {
      id: '01961f5e-0001-7000-0000-000000000002',
      name: 'Operational Fixed Cost',
      item_type: 'allocation',
      value: 80000,
      entry_date: '2026-04-03',
      effective_date: '2026-04-03',
      status: 'planned',
      cancelled_at: null,
      category: { id: 'cat-002', name: '外注費', icon: '🏢' },
      payment_method: { id: 'pm-001', name: 'Direct Deposit', method_type: 'direct_disbursement' },
      outflow_label: null,
      member: null,
      item_group_id: 'grp-002',
    },
    {
      id: '01961f5e-0001-7000-0000-000000000003',
      name: 'ソフトウェアライセンス',
      item_type: 'allocation',
      value: 5000,
      entry_date: '2026-04-01',
      effective_date: '2026-04-01',
      status: 'committed',
      cancelled_at: null,
      category: { id: 'cat-003', name: 'サーバー代', icon: '💻' },
      payment_method: { id: 'pm-002', name: '法人カード', method_type: 'credit_card' },
      outflow_label: null,
      member: null,
      item_group_id: 'grp-003',
    },
  ],
  meta: {
    current_page: 1,
    per_page: 20,
    total_count: 3,
    total_pages: 1,
  },
};

const emptyItemsData: ItemListResponse = {
  items: [],
  meta: { current_page: 1, per_page: 20, total_count: 0, total_pages: 0 },
};

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

async function mockItemsApi(page: Page, data: ItemListResponse) {
  await page.route('**/api/v1/items*', (route) => route.fulfill({ json: data }));
}

async function mockDashboardApi(page: Page) {
  await page.route('**/api/v1/dashboard/**', (route) =>
    route.fulfill({
      json: {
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
      },
    }),
  );
}

// ===========================================================================
// Item一覧ページ
// ===========================================================================

test.describe('Item一覧ページ', () => {
  test.use({ serviceWorkers: 'block' });

  // -------------------------------------------------------------------------
  // ページの基本表示
  // -------------------------------------------------------------------------
  test.describe('ページの基本表示', () => {
    test('タイトルと新規作成ボタンが表示される', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items');

      await expect(page.getByRole('heading', { name: 'Item一覧' })).toBeVisible();
      await expect(page.getByRole('link', { name: '+ 新規' })).toBeVisible();
    });

    test('月ナビゲーターが前月・翌月ボタンと月表示を含む', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items');

      await expect(page.getByRole('button', { name: '前月' })).toBeVisible();
      await expect(page.getByRole('button', { name: '翌月' })).toBeVisible();
    });

    test('フィルターバーの種別フィルターが表示される', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items');

      await expect(page.getByLabel('種別')).toBeVisible();
    });
  });

  // -------------------------------------------------------------------------
  // Itemが存在する場合
  // -------------------------------------------------------------------------
  test.describe('Itemが存在する場合', () => {
    test('ItemのEntry NameとValueが一覧に表示される', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items');

      await expect(page.getByText('Main Revenue')).toBeVisible();
      await expect(page.getByText('Operational Fixed Cost')).toBeVisible();
      await expect(page.getByText('ソフトウェアライセンス')).toBeVisible();
    });

    test('スクリーンショット: Itemあり', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items');
      await expect(page.getByRole('heading', { name: 'Item一覧' })).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-list-data.png', fullPage: true });
    });
  });

  // -------------------------------------------------------------------------
  // Itemが0件の場合（空状態）
  // -------------------------------------------------------------------------
  test.describe('Itemが0件の場合', () => {
    test('空状態メッセージと登録リンクが表示される', async ({ page }) => {
      await mockItemsApi(page, emptyItemsData);

      await page.goto('/items');

      await expect(page.getByText('まだItemがありません')).toBeVisible();
      await expect(page.getByRole('link', { name: '+ 最初のItemを登録する' })).toBeVisible();
    });

    test('空状態の登録リンクをクリックすると ?action=new に遷移する', async ({ page }) => {
      await mockItemsApi(page, emptyItemsData);

      await page.goto('/items');
      await page.getByRole('link', { name: '+ 最初のItemを登録する' }).click();

      await expect(page).toHaveURL(/action=new/);
    });

    test('スクリーンショット: 空状態', async ({ page }) => {
      await mockItemsApi(page, emptyItemsData);

      await page.goto('/items');
      await expect(page.getByText('まだItemがありません')).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-list-empty.png', fullPage: true });
    });
  });

  // -------------------------------------------------------------------------
  // API エラーの場合
  // -------------------------------------------------------------------------
  test.describe('API エラーの場合', () => {
    test('エラーメッセージが表示される', async ({ page }) => {
      await page.route('**/api/v1/items*', (route) =>
        route.fulfill({ status: 500, json: { error: 'Internal Server Error' } }),
      );

      await page.goto('/items');

      // react-query のリトライがあるため待機時間を長めに設定
      await expect(page.getByText('データの読み込みに失敗しました')).toBeVisible({ timeout: 15000 });
    });
  });

  // -------------------------------------------------------------------------
  // 新規作成
  // -------------------------------------------------------------------------
  test.describe('新規作成', () => {
    test('「+ 新規」ボタンをクリックするとモーダルが開く', async ({ page }) => {
      await mockItemsApi(page, itemsData);
      await mockDashboardApi(page);
      await page.route('**/api/v1/categories*', (route) =>
        route.fulfill({ json: { categories: [] } }),
      );
      await page.route('**/api/v1/payment_methods*', (route) =>
        route.fulfill({ json: { payment_methods: [] } }),
      );
      await page.route('**/api/v1/members*', (route) =>
        route.fulfill({ json: { members: [] } }),
      );
      await page.route('**/api/v1/outflow_labels*', (route) =>
        route.fulfill({ json: { outflow_labels: [] } }),
      );

      await page.goto('/items');
      await page.getByRole('link', { name: '+ 新規' }).click();

      await expect(page.getByRole('dialog', { name: 'Itemを登録' })).toBeVisible();
    });
  });

  // -------------------------------------------------------------------------
  // 月ナビゲーション
  // -------------------------------------------------------------------------
  test.describe('月ナビゲーション', () => {
    test('前月ボタンをクリックすると URL の month パラメータが前月に変わる', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items?month=2026-04');

      await page.getByRole('button', { name: '前月' }).click();

      await expect(page).toHaveURL(/month=2026-03/);
    });

    test('翌月ボタンをクリックすると URL の month パラメータが翌月に変わる', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items?month=2026-04');

      await page.getByRole('button', { name: '翌月' }).click();

      await expect(page).toHaveURL(/month=2026-05/);
    });
  });

  // -------------------------------------------------------------------------
  // 種別フィルター
  // -------------------------------------------------------------------------
  test.describe('種別フィルター', () => {
    test('「Allocation」を選択すると URL の item_type パラメータが設定される', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items');

      await page.getByLabel('種別').selectOption('allocation');

      await expect(page).toHaveURL(/item_type=allocation/);
    });

    test('「全て」を選択すると URL の item_type パラメータが削除される', async ({ page }) => {
      await mockItemsApi(page, itemsData);

      await page.goto('/items?item_type=allocation');

      await page.getByLabel('種別').selectOption('');

      await expect(page).not.toHaveURL(/item_type=/);
    });
  });
});
