import { expect, type Locator,type Page, test } from '@playwright/test';

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

/** モーダルを開いて dialog Locator を返す */
async function openItemModal(page: Page): Promise<Locator> {
  await page.goto('/?action=new');
  const dialog = page.getByRole('dialog', { name: 'Itemを登録' });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** JST の今日の日付を yyyy-MM-dd 形式で返す */
function todayJST(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
}

// ===========================================================================
// Item登録モーダル（MSW デフォルトモック使用）
// ===========================================================================

test.describe('Item登録モーダル', () => {
  // -----------------------------------------------------------------------
  // モーダルの開閉
  // -----------------------------------------------------------------------
  test.describe('モーダルの開閉', () => {
    test('「登録」リンクをクリックすると /?action=new に遷移しモーダルが開く', async ({
      page,
    }) => {
      await page.goto('/');

      await page.getByRole('link', { name: '登録' }).click();

      await expect(page).toHaveURL('/?action=new');

      const dialog = page.getByRole('dialog', { name: 'Itemを登録' });
      await expect(dialog).toBeVisible();
      await expect(
        dialog.getByRole('heading', { name: 'Itemを登録' }),
      ).toBeVisible();
    });

    test('閉じるボタンでモーダルが閉じて URL がホームに戻る', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      await dialog.getByRole('button', { name: '閉じる' }).click();

      await expect(dialog).not.toBeVisible();
      await expect(page).toHaveURL('/');
    });

    test("入力変更後のキャンセルは '入力内容が失われます' 確認ダイアログを経て閉じる", async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      // フォームを変更して isDirty にする
      await dialog.getByRole('textbox', { name: 'Entry Name' }).fill('テスト');

      let confirmMessage = '';
      page.on('dialog', async (d) => {
        confirmMessage = d.message();
        await d.accept();
      });

      await dialog.getByRole('button', { name: 'キャンセル' }).click();

      expect(confirmMessage).toContain('入力内容が失われます');
      await expect(dialog).not.toBeVisible();
    });

    test('入力変更後のキャンセルで確認ダイアログを拒否するとモーダルは開いたまま', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      await dialog.getByRole('textbox', { name: 'Entry Name' }).fill('テスト');

      page.on('dialog', (d) => d.dismiss());

      await dialog.getByRole('button', { name: 'キャンセル' }).click();

      // ダイアログを拒否したのでモーダルは開いたまま
      await expect(dialog).toBeVisible();
    });
  });

  // -----------------------------------------------------------------------
  // フォームのデフォルト値
  // -----------------------------------------------------------------------
  test.describe('新規作成時のデフォルト値', () => {
    test("種別は 'Allocation'、ステータスは '予定' が選択されている", async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      await expect(dialog.getByRole('radio', { name: 'Allocation' })).toBeChecked();
      await expect(
        dialog.getByRole('radio', { name: '予定' }),
      ).toBeChecked();
    });

    test('Entry Name・カテゴリ・Valueは空、Transaction Dateは JST の今日、Effective Dateは無効化で今日', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);
      const today = todayJST();

      await expect(
        dialog.getByRole('textbox', { name: 'Entry Name' }),
      ).toHaveValue('');
      await expect(dialog.getByLabel(/カテゴリ/)).toHaveValue('');
      await expect(
        dialog.getByRole('spinbutton', { name: 'Value（円）' }),
      ).toHaveValue('');
      await expect(dialog.getByLabel(/Transaction Date/)).toHaveValue(today);

      // Effective Dateは自動計算のため無効化されているが、値は今日で初期化されている
      const effectiveDate = dialog.getByLabel(/Effective Date/);
      await expect(effectiveDate).toBeDisabled();
      await expect(effectiveDate).toHaveValue(today);
    });

    test('詳細オプションは閉じている', async ({ page }) => {
      const dialog = await openItemModal(page);

      await expect(
        dialog.getByRole('button', { name: /詳細オプション/ }),
      ).toHaveAttribute('aria-expanded', 'false');
    });
  });

  // -----------------------------------------------------------------------
  // スクリーンショット
  // -----------------------------------------------------------------------
  test.describe('スクリーンショット', () => {
    test('モーダル初期表示', async ({ page }) => {
      const dialog = await openItemModal(page);
      await expect(dialog).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-modal-default.png' });
    });

    test('バリデーションエラー表示', async ({ page }) => {
      const dialog = await openItemModal(page);
      await dialog.getByRole('button', { name: '登録する' }).click();
      await expect(dialog.getByText('Entry Nameを入力してください')).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-modal-validation-error.png' });
    });

    test('詳細オプション展開時', async ({ page }) => {
      const dialog = await openItemModal(page);
      await dialog.getByRole('button', { name: /詳細オプション/ }).click();
      await expect(dialog.getByLabel(/Label/)).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-modal-advanced-options.png' });
    });

    test('Supplyモード', async ({ page }) => {
      const dialog = await openItemModal(page);
      await dialog.getByRole('radio', { name: 'Supply' }).click();
      await expect(dialog.getByRole('radio', { name: 'Supply' })).toBeChecked();

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-modal-supply.png' });
    });
  });

  // -----------------------------------------------------------------------
  // 種別による表示切替
  // -----------------------------------------------------------------------
  test.describe('種別による表示切替', () => {
    test('Allocation→Supplyに切替えるとPayment Methodが非表示になり、Allocationに戻すと再表示される', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      // Allocation（デフォルト）でPayment Methodが表示されている
      await expect(dialog.getByLabel(/Payment Method/)).toBeVisible();

      // Supplyに切り替え → 消える
      await dialog.getByRole('radio', { name: 'Supply' }).click();
      await expect(dialog.getByLabel(/Payment Method/)).not.toBeVisible();

      // Allocationに戻す → 再表示
      await dialog.getByRole('radio', { name: 'Allocation' }).click();
      await expect(dialog.getByLabel(/Payment Method/)).toBeVisible();
    });

    test('Supplyに切替えると詳細オプション内のLabelが非表示になる', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      // 詳細オプションを開く
      await dialog.getByRole('button', { name: /詳細オプション/ }).click();

      // Allocation時はLabelが表示される
      await expect(dialog.getByLabel(/Label/)).toBeVisible();

      // Supplyに切り替え → Labelが消える（SupplyにLabelは不要）
      await dialog.getByRole('radio', { name: 'Supply' }).click();
      await expect(dialog.getByLabel(/Label/)).not.toBeVisible();
    });
  });

  // -----------------------------------------------------------------------
  // 詳細オプション
  // -----------------------------------------------------------------------
  test.describe('詳細オプション', () => {
    test('トグルで開閉でき、開くとLabel・メンバー・メモが表示される', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      const toggleButton = dialog.getByRole('button', {
        name: /詳細オプション/,
      });

      // 初期状態は閉じている
      await expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

      // 開く → 子フィールドが表示
      await toggleButton.click();
      await expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
      await expect(dialog.getByLabel(/Label/)).toBeVisible();
      await expect(dialog.getByLabel(/メンバー/)).toBeVisible();
      await expect(dialog.getByRole('textbox', { name: 'メモ' })).toBeVisible();

      // 閉じる → 子フィールドが非表示
      await toggleButton.click();
      await expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    });

    test('メモに文字を入力できる', async ({ page }) => {
      const dialog = await openItemModal(page);

      await dialog.getByRole('button', { name: /詳細オプション/ }).click();

      const memoInput = dialog.getByRole('textbox', { name: 'メモ' });
      await memoInput.fill('テストメモ');
      await expect(memoInput).toHaveValue('テストメモ');
    });
  });

  // -----------------------------------------------------------------------
  // バリデーション
  // -----------------------------------------------------------------------
  test.describe('バリデーション', () => {
    test('未入力で送信するとEntry Name・カテゴリ・Valueの3つの必須エラーが表示される', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      await dialog.getByRole('button', { name: '登録する' }).click();

      await expect(
        dialog.getByText('Entry Nameを入力してください'),
      ).toBeVisible();
      await expect(
        dialog.getByText('カテゴリを選択してください'),
      ).toBeVisible();
      await expect(
        dialog.getByText('Valueを入力してください'),
      ).toBeVisible();
    });

    test('Entry Name101文字でエラー、100文字ちょうどではエラーにならない', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      const nameInput = dialog.getByRole('textbox', { name: 'Entry Name' });
      const errorText = dialog.getByText('100文字以内で入力してください');

      // 101文字 → エラー
      await nameInput.fill('あ'.repeat(101));
      await dialog.getByRole('button', { name: '登録する' }).click();
      await expect(errorText).toBeVisible();

      // 100文字に修正 → エラー消える
      await nameInput.fill('あ'.repeat(100));
      await dialog.getByRole('button', { name: '登録する' }).click();
      await expect(errorText).not.toBeVisible();
      // 100文字が実際にセットされていることを確認
      await expect(nameInput).toHaveValue('あ'.repeat(100));
    });

    test('メモ501文字でエラーが表示される', async ({ page }) => {
      const dialog = await openItemModal(page);

      await dialog.getByRole('button', { name: /詳細オプション/ }).click();

      await dialog.getByRole('textbox', { name: 'メモ' }).fill('あ'.repeat(501));

      await dialog.getByRole('button', { name: '登録する' }).click();

      await expect(
        dialog.getByText('500文字以内で入力してください'),
      ).toBeVisible();
    });
  });

  // -----------------------------------------------------------------------
  // アクセシビリティ
  // -----------------------------------------------------------------------
  test.describe('アクセシビリティ', () => {
    test('バリデーションエラー時に aria-invalid と aria-describedby が設定される', async ({
      page,
    }) => {
      const dialog = await openItemModal(page);

      await dialog.getByRole('button', { name: '登録する' }).click();

      const nameInput = dialog.getByRole('textbox', { name: 'Entry Name' });
      await expect(nameInput).toHaveAttribute('aria-invalid', 'true');

      // aria-describedby がエラーメッセージ要素を指している
      const describedBy = await nameInput.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      const errorElement = dialog.locator(`#${describedBy!.split(' ')[0]}`);
      await expect(errorElement).toContainText('Entry Nameを入力してください');
    });
  });
});

// ===========================================================================
// Installment Allocation関連テスト（制御されたモックデータ使用）
// ===========================================================================

/**
 * Installment Allocationテストでは MSW の Service Worker を無効化し、
 * page.route() で API レスポンスを制御する。
 * これによりPayment Method（Card Channel）等のデータが確定的になる。
 */
test.describe('Installment Allocation', () => {
  test.use({ serviceWorkers: 'block' });

  // テスト用固定データ
  // Closing Day15日・翌月10日払いのCard
  const CREDIT_CARD_ID = 'cc-001';
  const CASH_ID = 'cash-001';
  const CATEGORY_ID = 'cat-outflow-001';

  const mockCategories = {
    categories: [
      {
        id: CATEGORY_ID,
        item_type: 'allocation',
        name: 'Material Allocations',
        sort_order: 1,
        archived_at: null,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
      {
        id: 'cat-supply-001',
        item_type: 'supply',
        name: 'Core Supply',
        sort_order: 2,
        archived_at: null,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
    ],
  };

  const mockPaymentMethods = {
    payment_methods: [
      {
        id: CREDIT_CARD_ID,
        method_type: 'credit_card',
        name: 'テストカード',
        credit_card: {
          closing_day: 15,
          settlement_offset_months: 1,
          settlement_day: 10,
        },
        e_money_balance: null,
        archived_at: null,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
      {
        id: CASH_ID,
        method_type: 'cash',
        name: '現金',
        credit_card: null,
        e_money_balance: null,
        archived_at: null,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
    ],
  };

  const mockMembers = {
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
  };

  const mockLabels = {
    outflow_labels: [
      {
        id: 'label-001',
        name: 'Project Global',
        sort_order: 1,
        archived_at: null,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
    ],
  };

  /** 全 API をモックしてモーダルを開く */
  async function openModalWithMocks(page: Page): Promise<Locator> {
    await page.route('**/api/v1/categories', (route) =>
      route.fulfill({ json: mockCategories }),
    );
    await page.route('**/api/v1/payment_methods', (route) =>
      route.fulfill({ json: mockPaymentMethods }),
    );
    await page.route('**/api/v1/members', (route) =>
      route.fulfill({ json: mockMembers }),
    );
    await page.route('**/api/v1/outflow_labels', (route) =>
      route.fulfill({ json: mockLabels }),
    );
    await page.route('**/api/v1/items*', (route) =>
      route.fulfill({
        json: { items: [], meta: { total_count: 0, next_cursor: null } },
      }),
    );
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

    await page.goto('/?action=new');
    const dialog = page.getByRole('dialog', { name: 'Itemを登録' });
    await expect(dialog).toBeVisible();
    return dialog;
  }

  /** Card Channelを選択してInstallment Allocationトグルが出る状態にする */
  async function selectCreditCard(dialog: Locator) {
    await dialog.getByLabel(/Payment Method/).selectOption(CREDIT_CARD_ID);
  }

  /** Card選択 → Installment AllocationON → 総額と回数を入力してスケジュールを生成する */
  async function setupInstallment(
    dialog: Locator,
    totalValue: string,
    count: string,
  ) {
    await selectCreditCard(dialog);
    await dialog.getByRole('switch', { name: 'Installment Allocation' }).click();
    await dialog.getByLabel(/支払総額/).fill(totalValue);
    await dialog.getByLabel(/分割回数/).fill(count);
    await dialog.getByLabel(/分割回数/).blur();
    // テーブルが生成されるのを待つ
    await expect(dialog.getByText('支払いスケジュール')).toBeVisible();
  }

  // -----------------------------------------------------------------------
  // Installment Allocationトグルの表示条件
  // -----------------------------------------------------------------------
  test.describe('Installment Allocationトグルの表示条件', () => {
    test('Card Channel選択時のみInstallment Allocationトグルが表示される', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      // Card選択前 → トグルなし
      await expect(
        dialog.getByRole('switch', { name: 'Installment Allocation' }),
      ).not.toBeVisible();

      // Cardを選択 → トグル表示
      await selectCreditCard(dialog);
      await expect(
        dialog.getByRole('switch', { name: 'Installment Allocation' }),
      ).toBeVisible();

      // 現金に変更 → トグル非表示
      await dialog.getByLabel(/Payment Method/).selectOption(CASH_ID);
      await expect(
        dialog.getByRole('switch', { name: 'Installment Allocation' }),
      ).not.toBeVisible();
    });

    test('Supplyに切替えるとPayment MethodごとInstallment Allocationトグルが非表示になる', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      await selectCreditCard(dialog);
      await expect(
        dialog.getByRole('switch', { name: 'Installment Allocation' }),
      ).toBeVisible();

      await dialog.getByRole('radio', { name: 'Supply' }).click();
      await expect(
        dialog.getByRole('switch', { name: 'Installment Allocation' }),
      ).not.toBeVisible();
    });
  });

  // -----------------------------------------------------------------------
  // Installment AllocationON/OFFのフィールド切替
  // -----------------------------------------------------------------------
  test.describe('Installment AllocationON/OFFのフィールド切替', () => {
    test('OFF時は通常のValue・Effective Date、ON時は支払総額・分割回数・開始月に切替わる', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      // OFF（デフォルト）: 通常フィールド
      await expect(
        dialog.getByRole('spinbutton', { name: 'Value（円）' }),
      ).toBeVisible();
      await expect(dialog.getByLabel(/Effective Date/)).toBeVisible();
      await expect(dialog.getByLabel(/支払総額/)).not.toBeVisible();

      // Card選択 → ON
      await selectCreditCard(dialog);
      const toggle = dialog.getByRole('switch', { name: 'Installment Allocation' });
      await toggle.click();

      // ON: Installment Allocationフィールド
      await expect(dialog.getByLabel(/支払総額/)).toBeVisible();
      await expect(dialog.getByLabel(/分割回数/)).toBeVisible();
      await expect(dialog.getByLabel(/開始月/)).toBeVisible();
      await expect(
        dialog.getByRole('spinbutton', { name: 'Value（円）' }),
      ).not.toBeVisible();

      // OFF に戻す → 通常フィールドに復帰
      await toggle.click();
      await expect(dialog.getByLabel(/支払総額/)).not.toBeVisible();
      await expect(
        dialog.getByRole('spinbutton', { name: 'Value（円）' }),
      ).toBeVisible();
    });
  });

  // -----------------------------------------------------------------------
  // 支払いスケジュールテーブル
  // -----------------------------------------------------------------------
  test.describe('支払いスケジュールテーブル', () => {
    test('総額と回数を入力すると分割回数分のスケジュール行が生成される', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      await setupInstallment(dialog, '120000', '3');

      // 3行（均等割対象外チェックボックスの数で確認）
      await expect(
        dialog.getByRole('checkbox', { name: /均等割対象外/ }),
      ).toHaveCount(3);
    });

    test('割り切れないValueでは端数が初回の支払いに加算される', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      // 100,000円 ÷ 3回 = 33,333余り1
      await setupInstallment(dialog, '100000', '3');

      const values = dialog.getByRole('spinbutton', { name: /のValue/ });
      // 初回: 33,333 + 1(端数) = 33,334
      await expect(values.first()).toHaveValue('33334');
      // 2回目以降: 33,333
      await expect(values.nth(1)).toHaveValue('33333');
      await expect(values.nth(2)).toHaveValue('33333');
    });

    test('均等割対象外チェックでValue入力が有効化され、残額が他の回に再配分される', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      // 120,000円 ÷ 3回 = 40,000 × 3（割り切れる）
      await setupInstallment(dialog, '120000', '3');

      const firstValue = dialog
        .getByRole('spinbutton', { name: /のValue/ })
        .first();

      // 初期状態: 均等割のため disabled
      await expect(firstValue).toBeDisabled();

      // 初回を均等割対象外にする
      await dialog
        .getByRole('checkbox', { name: /均等割対象外/ })
        .first()
        .check();

      // Value入力が有効化される
      await expect(firstValue).toBeEnabled();

      // 50,000に変更 → 残り 70,000 ÷ 2 = 35,000 が他の回に再配分
      await firstValue.fill('50000');
      await firstValue.blur();

      await expect(
        dialog.getByRole('spinbutton', { name: /のValue/ }).nth(1),
      ).toHaveValue('35000');
      await expect(
        dialog.getByRole('spinbutton', { name: /のValue/ }).nth(2),
      ).toHaveValue('35000');
    });
  });

  // -----------------------------------------------------------------------
  // スクリーンショット
  // -----------------------------------------------------------------------
  test.describe('スクリーンショット', () => {
    test('Installment Allocation設定画面', async ({ page }) => {
      const dialog = await openModalWithMocks(page);
      await setupInstallment(dialog, '120000', '3');

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-modal-installment.png' });
    });

    test('Card Channel選択時', async ({ page }) => {
      const dialog = await openModalWithMocks(page);
      await selectCreditCard(dialog);
      await expect(dialog.getByRole('switch', { name: 'Installment Allocation' })).toBeVisible();

      await page.screenshot({ path: 'test-results/screenshots/resource-entry-modal-credit-card.png' });
    });
  });

  // -----------------------------------------------------------------------
  // Card ChannelのEffective Date自動計算
  // -----------------------------------------------------------------------
  test.describe('Card ChannelのEffective Date自動計算', () => {
    test('Closing Day15日のカードで4/20購入 → Effective Dateは翌々月6/10になる', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      // Transaction Dateを 4/20 に設定（Closing Day4/15を過ぎている）
      await dialog.getByLabel(/Transaction Date/).fill('2026-04-20');

      // Card選択でEffective Dateが自動計算される
      // 4/20 → 4/15超え → 翌月(5月)締め → +1ヶ月後の10日 = 6/10
      await selectCreditCard(dialog);

      await expect(dialog.getByLabel(/Effective Date/)).toHaveValue('2026-06-10');
    });
  });

  // -----------------------------------------------------------------------
  // Installment Allocationのバリデーション
  // -----------------------------------------------------------------------
  test.describe('Installment Allocationのバリデーション', () => {
    test('支払総額未入力で送信するとエラーになる', async ({ page }) => {
      const dialog = await openModalWithMocks(page);

      await selectCreditCard(dialog);
      await dialog.getByRole('switch', { name: 'Installment Allocation' }).click();

      // 他の必須Activity Itemは埋める
      await dialog.getByRole('textbox', { name: 'Entry Name' }).fill('テスト');
      await dialog.getByLabel(/カテゴリ/).selectOption(CATEGORY_ID);
      await dialog.getByLabel(/分割回数/).fill('3');
      await dialog.getByLabel(/分割回数/).blur();

      await dialog.getByRole('button', { name: '登録する' }).click();

      await expect(
        dialog.getByText('支払総額を入力してください'),
      ).toBeVisible();
    });
  });

  // -----------------------------------------------------------------------
  // ハッピーパス（制御されたモックで成功を検証）
  // -----------------------------------------------------------------------
  test.describe('ハッピーパス', () => {
    test('必須フィールドを入力して登録すると POST が成功しモーダルが閉じる', async ({
      page,
    }) => {
      const dialog = await openModalWithMocks(page);

      // POST リクエストをキャプチャして成功レスポンスを返す
      let capturedBody: Record<string, unknown> | null = null;
      await page.route('**/api/v1/item_groups', async (route) => {
        if (route.request().method() === 'POST') {
          capturedBody = route.request().postDataJSON();
          return route.fulfill({
            status: 201,
            json: {
              id: 'eg-001',
              name: 'テストAllocation',
              created_at: '2026-04-07T00:00:00Z',
              updated_at: '2026-04-07T00:00:00Z',
              items: [
                {
                  id: 'e-001',
                  name: 'テストAllocation',
                  item_type: 'allocation',
                  value: 3000,
                  entry_date: '2026-04-07',
                  effective_date: '2026-04-07',
                  status: 'planned',
                  outflow_label: null,
                  cancelled_at: null,
                  category: { id: CATEGORY_ID, name: 'Material Allocations', icon: null },
                  payment_method: null,
                  member: null,
                  item_group_id: 'eg-001',
                  estimated_value: null,
                  memo: null,
                  created_at: '2026-04-07T00:00:00Z',
                  updated_at: '2026-04-07T00:00:00Z',
                },
              ],
            },
          });
        }
        return route.continue();
      });

      // フォーム入力
      await dialog.getByRole('textbox', { name: 'Entry Name' }).fill('テストAllocation');
      await dialog.getByLabel(/カテゴリ/).selectOption(CATEGORY_ID);
      await dialog
        .getByRole('spinbutton', { name: 'Value（円）' })
        .fill('3000');

      // 登録
      await dialog.getByRole('button', { name: '登録する' }).click();

      // モーダルが閉じる（=登録成功）
      await expect(dialog).not.toBeVisible({ timeout: 5000 });

      // POST リクエストが送信されたことを検証
      expect(capturedBody).not.toBeNull();
    });
  });
});
