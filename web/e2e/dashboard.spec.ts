import { expect, type Page, test } from '@playwright/test';
import type { DashboardSummaryResponse } from '@portfolio/api-contract';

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
    { category_id: 'cat-1', category_name: '外注費', total_value: 80000 },
    { category_id: 'cat-2', category_name: 'サーバー代', total_value: 45000 },
    { category_id: 'cat-3', category_name: 'その他', total_value: 31000 },
    { category_id: 'cat-4', category_name: 'ソフトウェア', total_value: 12000 },
  ],
};

const emptyDashboardData: DashboardSummaryResponse = {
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

async function mockDashboardApi(page: Page, data: DashboardSummaryResponse) {
  await page.route('**/api/v1/dashboard/summary', (route) =>
    route.fulfill({ json: data }),
  );
}

// ===========================================================================
// ダッシュボード画面
// ===========================================================================

test.describe('ダッシュボード画面', () => {
  test.use({ serviceWorkers: 'block' });

  // -----------------------------------------------------------------------
  // データありの場合
  // -----------------------------------------------------------------------
  test.describe('Itemが存在する場合', () => {
    test('Current StatusProjectionカードが当月・来月のValueを表示する', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');

      await expect(page.getByRole('heading', { name: '当月', exact: true })).toBeVisible();
      await expect(page.getByText('¥1,250,000')).toBeVisible();
      await expect(page.getByRole('heading', { name: '来月', exact: true })).toBeVisible();
      await expect(page.getByText('¥1,395,000')).toBeVisible();
    });

    test('年間のProjectionが表示される', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');

      await expect(page.getByText('年間予測')).toBeVisible();
      await expect(page.getByText('+¥520,000')).toBeVisible();
    });

    test('チェック待ち件数がリンクとして表示される', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');

      await expect(page.getByText('チェック待ち')).toBeVisible();
      await expect(page.getByText('3件')).toBeVisible();
    });

    test('収支サマリーがInflow・Outflow・差引を表示する', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');

      const summaryHeading = page.getByRole('heading', { name: '当月のリソース需給サマリー' });
      await expect(summaryHeading).toBeVisible();
      // 収支サマリーセクション内のValueを検証（BalanceOutlookCards にも同額が表示されるため heading で特定）
      const summarySection = summaryHeading.locator('..');
      await expect(summarySection.getByText('¥350,000')).toBeVisible();
      await expect(summarySection.getByText('¥168,000')).toBeVisible();
      await expect(summarySection.getByText('+¥182,000')).toBeVisible();
    });

    test('カテゴリ別Outflowがドーナツチャートと凡例で表示される', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');

      await expect(page.getByText('区分別リソース配分（当月）')).toBeVisible();
      await expect(page.getByText('外注費')).toBeVisible();
      await expect(page.getByText('サーバー代')).toBeVisible();
      await expect(page.getByText('ソフトウェア')).toBeVisible();
    });

    test('ウェルカムメッセージは表示されない', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');

      await expect(page.getByText('ようこそ Ground Control へ')).not.toBeVisible();
    });

    test('スクリーンショット: データあり', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');
      await expect(page.getByText('区分別リソース配分（当月）')).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/dashboard-data.png', fullPage: true });
    });
  });

  // -----------------------------------------------------------------------
  // データなしの場合（空状態）
  // -----------------------------------------------------------------------
  test.describe('Itemが0件の場合', () => {
    test('ウェルカムメッセージと初回登録ボタンが表示される', async ({ page }) => {
      await mockDashboardApi(page, emptyDashboardData);
      await page.goto('/');

      await expect(page.getByText('ようこそ Ground Control へ')).toBeVisible();
      await expect(page.getByText('まずはリソース実績を登録してみましょう')).toBeVisible();
      await expect(page.getByRole('link', { name: 'リソース実績を登録' })).toBeVisible();
    });

    test('サマリーカードは表示されない', async ({ page }) => {
      await mockDashboardApi(page, emptyDashboardData);
      await page.goto('/');

      await expect(page.getByText('ようこそ Ground Control へ')).toBeVisible();
      await expect(page.getByText('当月のリソース需給サマリー')).not.toBeVisible();
      await expect(page.getByText('区分別リソース配分（当月）')).not.toBeVisible();
    });

    test('初回登録ボタンをクリックすると ?action=new に遷移する', async ({ page }) => {
      await mockDashboardApi(page, emptyDashboardData);
      await page.goto('/');

      await page.getByRole('link', { name: 'リソース実績を登録' }).click();
      await expect(page).toHaveURL('/?action=new');
    });

    test('スクリーンショット: 空状態', async ({ page }) => {
      await mockDashboardApi(page, emptyDashboardData);
      await page.goto('/');
      await expect(page.getByText('ようこそ Ground Control へ')).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/dashboard-empty.png', fullPage: true });
    });
  });

  // -----------------------------------------------------------------------
  // チェック待ちが0件の場合
  // -----------------------------------------------------------------------
  test.describe('チェック待ちが0件の場合', () => {
    test('チェック待ちカードが表示されない', async ({ page }) => {
      const noPendingData = { ...dashboardData, pending_check_count: 0 };
      await mockDashboardApi(page, noPendingData);
      await page.goto('/');

      await expect(page.getByText('チェック待ち')).not.toBeVisible();
    });
  });

  // -----------------------------------------------------------------------
  // モバイル表示のスクリーンショット
  // -----------------------------------------------------------------------
  test.describe('モバイル表示', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('スクリーンショット: モバイル データあり', async ({ page }) => {
      await mockDashboardApi(page, dashboardData);
      await page.goto('/');
      await expect(page.getByText('区分別リソース配分（当月）')).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/dashboard-mobile-data.png', fullPage: true });
    });

    test('スクリーンショット: モバイル 空状態', async ({ page }) => {
      await mockDashboardApi(page, emptyDashboardData);
      await page.goto('/');
      await expect(page.getByText('ようこそ Ground Control へ')).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/dashboard-mobile-empty.png', fullPage: true });
    });
  });

  // -----------------------------------------------------------------------
  // API エラーの場合
  // -----------------------------------------------------------------------
  test.describe('API エラーの場合', () => {
    test('エラーメッセージが表示される', async ({ page }) => {
      await page.route('**/api/v1/dashboard/summary', (route) =>
        route.fulfill({ status: 500, json: { error: 'Internal Server Error' } }),
      );
      await page.goto('/');

      // react-query がデフォルト3回リトライするため、エラー表示まで時間がかかる
      await expect(
        page.getByText('データの読み込みに失敗しました'),
      ).toBeVisible({ timeout: 15000 });
    });
  });
});
