import { expect,test } from '@playwright/test';

test.describe('ホーム画面', () => {
  test('タイトルと登録ボタンが表示される', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: '[Project Name]' })).toBeVisible();
    await expect(page.getByRole('link', { name: '登録' })).toBeVisible();
  });
});
