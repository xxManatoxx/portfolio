import { expect, type Page, test } from '@playwright/test';

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

async function mockMembersApi(page: Page) {
  await page.route('**/api/v1/members*', (route) =>
    route.fulfill({
      json: {
        members: [
          {
            id: 'member-001',
            name: 'テストメンバー',
            user_id: null,
            role: 'admin',
            created_at: '2026-01-01T00:00:00Z',
            updated_at: '2026-01-01T00:00:00Z',
          },
        ],
      },
    }),
  );
}

// ===========================================================================
// 設定ページ
// ===========================================================================

test.describe('設定ページ', () => {
  test.use({ serviceWorkers: 'block' });

  // -------------------------------------------------------------------------
  // ページの基本表示
  // -------------------------------------------------------------------------
  test.describe('ページの基本表示', () => {
    test('タイトルと2つのタブが表示される', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings');

      await expect(page.getByRole('heading', { name: '設定' })).toBeVisible();
      await expect(page.getByRole('tab', { name: 'Project Dashboard設定' })).toBeVisible();
      await expect(page.getByRole('tab', { name: '個人設定' })).toBeVisible();
    });

    test("デフォルトで 'Project Dashboard設定' タブが選択されている", async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings');

      await expect(page.getByRole('tab', { name: 'Project Dashboard設定' })).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tab', { name: '個人設定' })).toHaveAttribute('aria-selected', 'false');
    });

    test('スクリーンショット: Project Dashboard設定タブ', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings');
      await expect(page.getByRole('heading', { name: '設定' })).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/settings-project.png', fullPage: true });
    });
  });

  // -------------------------------------------------------------------------
  // タブ切り替え
  // -------------------------------------------------------------------------
  test.describe('タブ切り替え', () => {
    test("'個人設定' タブをクリックすると切り替わり URL が ?tab=personal になる", async ({
      page,
    }) => {
      await mockMembersApi(page);

      await page.goto('/settings');
      await page.getByRole('tab', { name: '個人設定' }).click();

      await expect(page.getByRole('tab', { name: '個人設定' })).toHaveAttribute('aria-selected', 'true');
      await expect(page).toHaveURL(/tab=personal/);
    });

    test('Project Dashboard設定タブに戻すと URL が ?tab=project になる', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings?tab=personal');
      await page.getByRole('tab', { name: 'Project Dashboard設定' }).click();

      await expect(page.getByRole('tab', { name: 'Project Dashboard設定' })).toHaveAttribute('aria-selected', 'true');
      await expect(page).toHaveURL(/tab=project/);
    });

    test('スクリーンショット: 個人設定タブ', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings?tab=personal');
      await expect(page.getByRole('tab', { name: '個人設定' })).toHaveAttribute('aria-selected', 'true');

      await page.screenshot({ path: 'test-results/screenshots/settings-personal.png', fullPage: true });
    });
  });

  // -------------------------------------------------------------------------
  // URL パラメータによるタブ初期化
  // -------------------------------------------------------------------------
  test.describe('URL パラメータによるタブ初期化', () => {
    test('?tab=personal で直接アクセスすると個人設定タブが選択されている', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings?tab=personal');

      await expect(page.getByRole('tab', { name: '個人設定' })).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tab', { name: 'Project Dashboard設定' })).toHaveAttribute('aria-selected', 'false');
    });

    test('不正な ?tab= 値はデフォルトのProject Dashboard設定タブにフォールバックする', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings?tab=invalid');

      await expect(page.getByRole('tab', { name: 'Project Dashboard設定' })).toHaveAttribute('aria-selected', 'true');
    });
  });

  // -------------------------------------------------------------------------
  // ナビゲーション
  // -------------------------------------------------------------------------
  test.describe('ナビゲーション', () => {
    test("'戻る'ボタンをクリックするとホームに遷移する", async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings');
      await page.getByRole('button', { name: 'ホームに戻る' }).click();

      await expect(page).toHaveURL('/');
    });
  });

  // -------------------------------------------------------------------------
  // Project Dashboard設定タブのコンテンツ
  // -------------------------------------------------------------------------
  test.describe('Project Dashboard設定タブのコンテンツ', () => {
    test('Project Dashboard情報・メンバー管理・メニューセクションが表示される', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings');

      await expect(page.getByText('Project Dashboard情報')).toBeVisible();
      await expect(page.getByText('メンバー管理')).toBeVisible();
      await expect(page.getByText('メニュー')).toBeVisible();
    });

    test('取得済みメンバーがリストに表示される', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings');

      await expect(page.getByText('テストメンバー')).toBeVisible();
    });
  });

  // -------------------------------------------------------------------------
  // 個人設定タブのコンテンツ
  // -------------------------------------------------------------------------
  test.describe('個人設定タブのコンテンツ', () => {
    test('言語・テーマ・アカウントセクションが表示される', async ({ page }) => {
      await mockMembersApi(page);

      await page.goto('/settings?tab=personal');

      await expect(page.getByText('言語')).toBeVisible();
      await expect(page.getByText('テーマ')).toBeVisible();
      await expect(page.getByText('アカウント')).toBeVisible();
    });
  });
});
