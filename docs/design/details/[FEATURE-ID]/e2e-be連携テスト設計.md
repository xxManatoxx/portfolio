# E2E テスト BE 連携設計

## 概要

既存の MSW モック E2E テストを、実際の Rails API + PostgreSQL + Firebase Auth Emulator と連携して通しで実行できるようにする設計。

---

## 現状分析

### 現在の E2E テスト構成

| 分類 | スペック | モック方式 | BE 連携 |
|------|---------|-----------|---------|
| MSW モック | `dashboard.spec.ts` | `page.route()` | なし |
| MSW モック | `item-list.spec.ts` | `page.route()` | なし |
| MSW モック | `item-modal.spec.ts` | MSW デフォルト | なし |
| MSW モック | `settings.spec.ts` | `page.route()` | なし |
| MSW モック | `home.spec.ts` | なし（静的） | なし |
| API 結合 | `api-auth.spec.ts` | なし | あり（REST API 直接） |

### 実行モードの切り替え

```
make web-e2e           → MSW モック（FE 単体）
make web-e2e-api       → E2E_WITH_API=true（BE 連携）
```

### 既に実装済みのインフラ

- Firebase Auth Emulator（docker-compose）
- `e2e/global-setup.ts`（ユーザー作成 + DB シード）
- `e2e/global-teardown.ts`（Emulator ユーザー削除）
- `backend/db/seeds/e2e.rb`（テストデータ投入）
- `e2e/helpers/auth-fixture.ts`（認証情報の共有）

### ギャップ

| Activity Item | 現状 | 必要な対応 |
|------|------|-----------|
| 認証付きブラウザテスト | REST API テスト（`api-auth.spec.ts`）のみ | ブラウザで認証済み状態を再現する仕組み |
| テストデータの充実 | User + Project + Categories のみ | PaymentMethods + ItemGroups/Items + Members + OutflowLabels |
| DB クリーンアップ | globalTeardown で Firebase のみ | テスト間の DB データ分離（トランザクションロールバック or truncate） |
| MSW → 実 API 切り替え | スペックごとに `page.route()` でモック | BE 連携モードでは `page.route()` を無効化する仕組み |
| マスタ API のハンドラ | MSW デフォルトで返却 | 実 API から取得するため不要だが、認証必須 |
| Next.js の認証ガード | MSW モック時はバイパス | 実 API 連携時は Firebase SDK でログイン状態が必要 |

---

## 設計方針

### 原則

1. **既存の MSW モック E2E は維持する** — FE 単体テストとして引き続き有用
2. **BE 連携モードは追加レイヤー** — `E2E_WITH_API=true` 時のみ有効化
3. **テストデータの冪等性** — シードは `find_or_create_by!` で冪等。複数回実行可能
4. **テスト間の独立性** — 各テストが作成したデータはテスト後にクリーンアップ
5. **認証は REST API 経由** — ブラウザ操作でのログインは実装コスト高。storageState 注入で代替

---

## アーキテクチャ

### テスト実行フロー

```
┌─────────────────────────────────────────────────────────┐
│ make web-e2e-api                                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. globalSetup                                         │
│     ├─ Firebase Emulator: ユーザー作成                    │
│     ├─ Rails DB: シードデータ投入（docker compose exec）  │
│     └─ .auth/test-user.json に認証情報保存               │
│                                                         │
│  2. Playwright project: "api-setup"                     │
│     ├─ Firebase Emulator REST API でログイン              │
│     ├─ Next.js アプリにアクセス                           │
│     ├─ localStorage に Firebase 認証トークンを注入        │
│     └─ storageState を .auth/user.json に保存            │
│                                                         │
│  3. Playwright project: "api-tests"                     │
│     ├─ storageState: .auth/user.json（認証済み状態復元）  │
│     ├─ page.route() なし（実 API 通信）                  │
│     └─ 各画面の表示・操作・データ永続化を検証              │
│                                                         │
│  4. globalTeardown                                      │
│     └─ Firebase Emulator ユーザー削除                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Playwright プロジェクト構成

```typescript
// playwright.config.ts（BE連携モード時）
projects: [
  // 1. 認証セットアップ（storageState 保存）
  {
    name: 'api-setup',
    testMatch: /api-setup\.ts/,
  },

  // 2. BE 連携テスト（認証済み状態で実行）
  {
    name: 'api-tests',
    dependencies: ['api-setup'],
    use: {
      storageState: './e2e/.auth/user.json',
    },
    testMatch: /api-.*\.spec\.ts/,
  },

  // 3. 既存の MSW モックテスト（BE連携モードでも実行可）
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
    testIgnore: /api-.*\.(spec|setup)\.ts/,
  },
]
```

---

## 実装タスク

### Phase 1: 認証付きブラウザテストの基盤

#### 1-1. Playwright 認証セットアッププロジェクト

**ファイル**: `web/e2e/api-setup.ts`

Firebase Emulator REST API でログインし、Next.js アプリの localStorage に認証情報を注入して storageState を保存する。

```typescript
import { test as setup } from '@playwright/test';
import { signIn } from './helpers/firebase-emulator';
import { getTestUser } from './helpers/auth-fixture';

setup('認証セットアップ', async ({ page }) => {
  const user = getTestUser();

  // 1. Firebase Emulator REST API でトークン取得
  const { idToken } = await signIn(user.email, user.password);

  // 2. Next.js アプリにアクセス（認証ガード前にlocalStorage設定が必要）
  await page.goto('/');

  // 3. Firebase Auth の状態を localStorage/IndexedDB に注入
  //    Firebase SDK は内部で IndexedDB を使うため、
  //    page.evaluate() で firebase.auth().signInWithCustomToken() を使うか、
  //    authStateReady を待つアプローチが必要
  //
  //    代替案: 環境変数 E2E_AUTH_TOKEN を Next.js に渡し、
  //    AuthProvider が E2E モード時にトークンを直接使用する
  await page.evaluate((token) => {
    // AuthProvider の E2E バイパス用に sessionStorage に保存
    sessionStorage.setItem('e2e-auth-token', token);
  }, idToken);

  // 4. リロードして認証済み状態を反映
  await page.goto('/');

  // 5. 認証済み状態を storageState として保存
  await page.context().storageState({ path: './e2e/.auth/user.json' });
});
```

#### 1-2. AuthProvider の E2E モード対応

**ファイル**: `web/src/components/providers/AuthProvider.tsx`

```typescript
// E2E_WITH_API モード時の認証バイパス
// sessionStorage の e2e-auth-token があれば、Firebase SDK のログインをスキップし
// トークンを直接 tokenProvider に注入する

const isE2EAuth = typeof window !== 'undefined'
  && sessionStorage.getItem('e2e-auth-token');

if (isE2EAuth) {
  setTokenProvider(async () => sessionStorage.getItem('e2e-auth-token'));
}
```

**注意**: この分岐は `process.env.NODE_ENV === 'test'` または `process.env.E2E_WITH_API` でガードし、本番ビルドに含めない。

#### 1-3. playwright.config.ts の更新

`E2E_WITH_API=true` 時に api-setup / api-tests プロジェクトを追加する。

```typescript
const isApiMode = !!process.env.E2E_WITH_API;

projects: [
  // BE 連携モード: 認証セットアップ
  ...(isApiMode ? [{
    name: 'api-setup',
    testMatch: /api-setup\.ts/,
  }] : []),

  // BE 連携モード: 結合テスト
  ...(isApiMode ? [{
    name: 'api-tests',
    dependencies: ['api-setup'],
    use: { storageState: './e2e/.auth/user.json' },
    testMatch: /api-.*\.spec\.ts/,
  }] : []),

  // 既存: MSW モックテスト
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
    testIgnore: isApiMode ? undefined : /api-.*\.(spec|setup)\.ts/,
  },
]
```

---

### Phase 2: テストデータの充実

#### 2-1. E2E シードスクリプトの拡張

**ファイル**: `backend/db/seeds/e2e.rb`

現在のシードに以下を追加:

```ruby
# --- PaymentMethods ---
cash = PaymentMethod.find_or_create_by!(name: "現金", method_type: "petty_cash")
credit_card = PaymentMethod.find_or_create_by!(name: "楽天カード", method_type: "credit_card") do |pm|
  pm.credit_card = CreditCard.new(closing_day: 15, settlement_day: 10, settlement_offset_months: 1)
end
e_money = PaymentMethod.find_or_create_by!(name: "PayPay", method_type: "e_money")

# --- OutflowLabels ---
OutflowLabel.find_or_create_by!(name: "Organization Group")
OutflowLabel.find_or_create_by!(name: "個人")

# --- サンプルエントリ（ダッシュボード表示用） ---
food_category = Category.find_by!(name: "Consumable Resource Cost")
salary_category = Category.find_by!(name: "Main Performance Revenue")

item_group = ItemGroup.find_or_create_by!(name: "E2Eシード: Main Performance Revenue") do |eg|
  eg.items.build(
    name: "4月分のMain Performance Revenue",
    item_type: "inflow",
    value: 300000,
    category: salary_category,
    payment_method: cash,
    item_date: Date.today.beginning_of_month,
    effective_date: Date.today.beginning_of_month,
    status: "settled"
  )
end

ItemGroup.find_or_create_by!(name: "E2Eシード: スーパー") do |eg|
  eg.items.build(
    name: "食料品",
    item_type: "outflow",
    value: 5000,
    category: food_category,
    payment_method: cash,
    item_date: Date.today,
    effective_date: Date.today,
    status: "scheduled"
  )
end
```

#### 2-2. JSON 出力の拡張

シードの出力に category_id 等を追加し、テストから参照可能にする。

```ruby
puts JSON.generate({
  user_id: user.id,
  project_id: project.id,
  email: user.email,
  firebase_uid: user.firebase_uid,
  categories: Category.pluck(:id, :name).to_h { |id, name| [name, id] },
  payment_methods: PaymentMethod.pluck(:id, :name).to_h { |id, name| [name, id] },
})
```

---

### Phase 3: BE 連携テストスペックの作成

#### 3-1. ダッシュボード結合テスト

**ファイル**: `web/e2e/api-dashboard.spec.ts`

```typescript
import { expect, test } from '@playwright/test';

test.describe('ダッシュボード（BE連携）', () => {
  test('シードデータのStatus Projectionが表示される', async ({ page }) => {
    await page.goto('/');
    // シードで投入したMain Performance Revenue(300,000) - 食料品(5,000) = 当月Current Status Balance 295,000
    // 実際の値はシードデータと BE の計算ロジックに依存
    await expect(page.getByRole('heading', { name: '当月' })).toBeVisible();
  });

  test('Item一覧にシードデータのエントリが表示される', async ({ page }) => {
    await page.goto('/items');
    await expect(page.getByText('4月分のMain Performance Revenue')).toBeVisible();
    await expect(page.getByText('食料品')).toBeVisible();
  });
});
```

#### 3-2. Item登録の結合テスト

**ファイル**: `web/e2e/api-item-create.spec.ts`

```typescript
import { expect, test } from '@playwright/test';

test.describe('Item登録（BE連携）', () => {
  test('Itemを登録し、一覧に表示される', async ({ page }) => {
    // 1. 登録モーダルを開く
    await page.goto('/?action=new');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    // 2. フォーム入力
    await dialog.getByLabel('Item Name').fill('E2Eテスト: Infrastructure B代');
    await dialog.getByLabel('Value').fill('8000');
    // カテゴリ・Payment Methodはシードで投入済みのものをセレクトボックスから選択
    // ... (UI操作)

    // 3. 保存
    await dialog.getByRole('button', { name: '保存' }).click();

    // 4. 一覧に反映されていることを確認
    await page.goto('/items');
    await expect(page.getByText('E2Eテスト: Infrastructure B代')).toBeVisible();
  });
});
```

#### 3-3. 設定の結合テスト

**ファイル**: `web/e2e/api-settings.spec.ts`

```typescript
import { expect, test } from '@playwright/test';

test.describe('設定（BE連携）', () => {
  test('Project System Nameを変更できる', async ({ page }) => {
    await page.goto('/settings');
    // Project System Name変更フォームの操作 → API 経由で保存 → リロード後に反映確認
  });

  test('メンバー一覧にシードデータのメンバーが表示される', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.getByText('テストユーザー')).toBeVisible();
  });
});
```

---

### Phase 4: テスト間のデータ分離

#### 選択肢の比較

| 方式 | メリット | デメリット |
|------|---------|-----------|
| A. トランザクションロールバック | テスト間の完全な分離 | Playwright（プロセス外）からは制御不可 |
| B. テスト後の truncate | シンプル | 全テーブル truncate は遅い |
| C. テスト前の DB リセット + 再シード | 確実 | シード実行に時間がかかる |
| D. テストデータのタグ付け + 選択削除 | 高速 | 実装が複雑 |

#### 推奨: 方式 C（テスト前リセット + 再シード）

E2E テストの実行頻度（CI で1回 / ローカルで開発時のみ）を考慮すると、シンプルさが最優先。

```typescript
// e2e/global-setup.ts
async function globalSetup() {
  await clearAllUsers();                        // Firebase Emulator
  await resetDatabase();                        // Rails: rails db:reset (test)
  const { localId, idToken } = await createUser(TEST_EMAIL, TEST_PASSWORD);
  const seedResult = seedDatabase(localId, TEST_EMAIL);
  // ... 認証情報保存
}
```

`resetDatabase()` の実装:

```typescript
export function resetDatabase(): void {
  execSync(
    `docker compose exec -T web bash -c 'RAILS_ENV=test rails db:reset'`,
    { cwd: process.env.PROJECT_ROOT ?? `${__dirname}/../../../`, timeout: 60_000 }
  );
}
```

**注意**: `RAILS_ENV=test` で実行するか、E2E 専用の DB（`app_e2e`）を用意するかは要検討。開発用 DB（`app_development`）を汚さないようにする。

---

### Phase 5: CI 統合

#### GitHub Actions ワークフロー

```yaml
# .github/workflows/e2e.yml
name: E2E Tests
on:
  pull_request:
    branches: [develop]

jobs:
  e2e:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: password
        ports: ['5432:5432']

    steps:
      - uses: actions/checkout@v4

      - name: Start Firebase Emulator
        run: docker compose up -d firebase-emulator
        # healthcheck で起動待ち

      - name: Setup Rails
        run: |
          docker compose up -d web
          docker compose exec -T web rails db:create db:migrate

      - name: Install Playwright
        run: cd web && npx playwright install --with-deps chromium

      - name: Run E2E (BE連携)
        run: make web-e2e-api

      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: web/playwright-report/
```

---

## ディレクトリ構成（完成形）

```
web/e2e/
├── .auth/                          # gitignore 対象
│   ├── test-user.json              # globalSetup が生成
│   └── user.json                   # api-setup が生成（storageState）
├── helpers/
│   ├── auth-fixture.ts             # 認証情報読み取り
│   ├── firebase-emulator.ts        # Emulator REST API ヘルパー
│   └── seed-database.ts            # Rails DB シード実行
├── global-setup.ts                 # テスト前セットアップ
├── global-teardown.ts              # テスト後クリーンアップ
├── api-setup.ts                    # 認証セットアップ（storageState保存）
│
├── # --- MSW モック（FE 単体） ---
├── home.spec.ts
├── dashboard.spec.ts
├── item-list.spec.ts
├── item-modal.spec.ts
├── settings.spec.ts
│
├── # --- BE 連携 ---
├── api-auth.spec.ts                # 既存: 認証 API テスト
├── api-dashboard.spec.ts           # 新規: ダッシュボード結合
├── api-item-create.spec.ts        # 新規: Item登録結合
├── api-item-list.spec.ts          # 新規: Item一覧結合
└── api-settings.spec.ts            # 新規: 設定結合
```

---

## 実装順序

| Phase | タスク | 見積 |
|-------|-------|------|
| 1-1 | `api-setup.ts`（認証セットアッププロジェクト） | 小 |
| 1-2 | `AuthProvider` の E2E 認証バイパス | 小 |
| 1-3 | `playwright.config.ts` の projects 更新 | 小 |
| 2-1 | `e2e.rb` シードデータ拡充 | 中 |
| 2-2 | `auth-fixture.ts` の出力拡張 | 小 |
| 3-1 | `api-dashboard.spec.ts` | 中 |
| 3-2 | `api-item-create.spec.ts` | 大 |
| 3-3 | `api-settings.spec.ts` | 中 |
| 4 | DB リセット + 再シード or E2E 専用 DB | 中 |
| 5 | GitHub Actions ワークフロー | 中 |

**推奨の着手順**: Phase 1 → Phase 2 → Phase 3-1 → 動作確認 → Phase 3-2, 3-3 → Phase 4 → Phase 5

---

## 検討事項・決定が必要なActivity Item

### 1. E2E 用 DB の分離

| 選択肢 | 説明 |
|--------|------|
| A. 開発 DB と共用（`RAILS_ENV=development`） | シンプルだが開発データが汚れる |
| B. テスト DB と共用（`RAILS_ENV=test`） | RSpec と競合する可能性 |
| C. E2E 専用 DB（`app_e2e`） | 安全だが database.yml の追加設定が必要 |

**推奨**: **C（E2E 専用 DB）** — 他の環境と干渉しない

### 2. 認証トークンの注入方式

| 選択肢 | 説明 |
|--------|------|
| A. sessionStorage 注入 | シンプルだが AuthProvider の改修が必要 |
| B. Firebase SDK の signInWithEmailAndPassword | 本物の認証フローだが Emulator REST API より遅い |
| C. Cookie ベースの認証バイパス | Rails 側に E2E 用のエンドポイントが必要 |

**推奨**: **A（sessionStorage 注入）** — FE のみの変更で完結

### 3. テストデータのクリーンアップ粒度

| 選択肢 | 説明 |
|--------|------|
| A. テストスイート単位（全テスト前に1回リセット） | シンプル・高速 |
| B. テストファイル単位（各 spec の beforeAll で） | 中程度の分離 |
| C. テストケース単位（各 test の before で） | 完全分離だが遅い |

**推奨**: **A（テストスイート単位）** — E2E テストの実行時間を考慮

---

## 注意事項

- `FIREBASE_AUTH_EMULATOR_HOST` は本番環境に**絶対に設定しない**（署名検証が無効化される）
- E2E 認証バイパスコードは `process.env.NODE_ENV !== 'production'` でガードする
- Emulator の JWT は `alg: "none"`（署名なし）。本番の RS256 とは検証方式が異なる
- `docker compose exec` のタイムアウト（30秒）は、DB マイグレーション込みの場合に不足する可能性あり
- CI 環境では `docker compose` の起動完了を healthcheck で待つ必要がある

---

最終更新日: 2026-04-10
