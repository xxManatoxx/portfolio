# 設定画面 実装プラン

## 概要

設定画面（`/settings`）の BE/FE 実装。Project Dashboard設定タブと個人設定タブを SearchParams で切り替え表示する。

### 対象 API エンドポイント

API Contract（Zod スキーマ・パス定義）は **全て定義済み**。BE/FE 実装のみ必要。

| エンドポイント | 用途 | 状態 |
|---|---|---|
| `PATCH /api/v1/projects/current` | Project System Name更新 | BE 未実装 |
| `GET /api/v1/members` | メンバー一覧取得 | BE 未実装 |
| `POST /api/v1/members` | メンバー追加 | BE 未実装 |
| `PATCH /api/v1/members/{id}` | メンバー更新 | BE 未実装 |
| `GET /api/v1/members/{member_id}/work_contract` | 勤務条件取得 | BE 未実装 |
| `POST /api/v1/members/{member_id}/work_contract` | 勤務条件作成 | BE 未実装 |
| `PATCH /api/v1/members/{member_id}/work_contract` | 勤務条件更新 | BE 未実装 |
| `GET /api/v1/user_settings` | 個人設定取得 | BE 未実装 |
| `PATCH /api/v1/user_settings` | 個人設定更新（テーマ） | BE 未実装 |

### DB マイグレーション

| テーブル | 状態 | 対応 |
|---|---|---|
| `user_settings` | 未作成 | マイグレーション必要 |
| `work_contracts` | 未作成 | マイグレーション必要 |
| `members.role` | カラム未存在 | マイグレーション必要（role カラム追加） |

---

## Phase 1: DB マイグレーション + Model

### 1-1. members テーブルに role カラム追加

```ruby
# db/migrate/YYYYMMDD_add_role_to_members.rb
add_column :members, :role, :string, null: false, default: "admin"
```

**Member モデル更新:**
- `validates :role, inclusion: { in: ApiEnums::MEMBER_ROLE }` 追加

### 1-2. user_settings テーブル作成

```ruby
# db/migrate/YYYYMMDD_create_user_settings.rb
create_table :user_settings, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
  t.uuid :user_id, null: false
  t.jsonb :settings, null: false, default: {}
  t.timestamps
end
add_index :user_settings, :user_id, unique: true
add_foreign_key :user_settings, :users, on_delete: :cascade
```

**UserSetting モデル作成:**
- `belongs_to :user`
- `validates :user_id, uniqueness: true`
- JSONB であることをモデル外に漏らさない。各設定値を個別の属性として公開する:
  ```ruby
  # デフォルト値はモデル側で定義（DB の default は空 {}）
  DEFAULT_THEME = "starfield"

  def theme
    settings&.dig("theme") || DEFAULT_THEME
  end

  def theme=(value)
    self.settings = (settings || {}).merge("theme" => value)
  end
  ```
- 将来の設定追加時も同様に getter/setter を追加するだけで対応可能
- 全設定値は Optional（未設定時はデフォルト値を返す）

**User モデル更新:**
- `has_one :user_setting, dependent: :destroy`

### 1-3. work_contracts テーブル作成

```ruby
# db/migrate/YYYYMMDD_create_work_contracts.rb
create_table :work_contracts, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
  t.uuid :project_id, null: false
  t.uuid :member_id, null: false
  t.integer :hourly_wage, null: false
  t.integer :transportation_fee, default: 0, null: false
  t.string :transportation_fee_unit, default: "daily", null: false
  t.integer :closing_day, null: false
  t.integer :settlement_day, null: false
  t.integer :settlement_offset_months, default: 1, null: false
  t.timestamps
end
add_index :work_contracts, :member_id, unique: true
add_index :work_contracts, :project_id
add_foreign_key :work_contracts, :projects, on_delete: :cascade
add_foreign_key :work_contracts, :members, on_delete: :cascade
```

**WorkContract モデル作成:**
- `acts_as_tenant :project`
- `belongs_to :project`, `belongs_to :member`
- バリデーション: hourly_wage >= 1, closing_day 1-31, settlement_day 1-31, settlement_offset_months 0-2

**Member モデル更新:**
- `has_one :work_contract, dependent: :destroy`

**Project モデル更新:**
- `has_many :work_contracts, dependent: :destroy`

**ファクトリー作成:**
- `spec/factories/user_settings.rb`
- `spec/factories/work_contracts.rb`

---

## Phase 2: BE — Projects API

### 2-1. ProjectsController

`backend/app/controllers/api/v1/projects_controller.rb`

```ruby
# update アクション: PATCH /api/v1/projects/current
# set_project! で取得した project を更新
```

### 2-2. Form / UseCase / Repo / Serializer / Policy

| ファイル | 責務 |
|---|---|
| `forms/v1/project_form.rb` | name: 1-50 文字バリデーション |
| `use_cases/v1/projects/update_use_case.rb` | authorize + Repo + ActivityLog |
| `repositories/project_repository.rb` | save |
| `serializers/v1/project_serializer.rb` | id, name, member_count, timestamps |
| `policies/project_policy.rb` | update?: editor_or_above? |

### 2-3. ルーティング追加

```ruby
# config/routes/v1.rb
resource :projects, only: [] do
  patch :current, on: :collection
end
```

### 2-4. Request Spec

- 正常系: 200 + スキーマ準拠 + name 更新反映
- 異常系: 422（空文字・51 文字以上）

---

## Phase 3: BE — Members API

### 3-1. MembersController

`backend/app/controllers/api/v1/members_controller.rb`

- `index`: メンバー一覧（has_user, has_work_contract を含む）
- `create`: メンバー追加（name, role, email）
- `update`: メンバー更新（name, role の部分更新）

### 3-2. Form / UseCase / Repo / Finder / Serializer / Policy

| ファイル | 責務 |
|---|---|
| `forms/v1/member_form.rb` | name 1-50, role inclusion |
| `forms/v1/create_member_form.rb` | name 1-50, role optional, email optional |
| `use_cases/v1/members/index_use_case.rb` | authorize + Finder |
| `use_cases/v1/members/create_use_case.rb` | authorize + transaction + Repo + ActivityLog |
| `use_cases/v1/members/update_use_case.rb` | authorize + transaction + Repo + ActivityLog |
| `repositories/member_repository.rb` | find, save |
| `finders/member_finder.rb` | project.members（includes :work_contract） |
| `serializers/v1/member_serializer.rb` | id, name, role, has_user, has_work_contract, timestamps |
| `policies/member_policy.rb` | index?: viewer_or_above?, create?/update?: editor_or_above? |

### 3-3. ルーティング追加

```ruby
resources :members, only: [:index, :create, :update]
```

### 3-4. Request Spec

- `GET /api/v1/members`: 200 + members 配列 + has_user/has_work_contract フラグ
- `POST /api/v1/members`: 201 + Member 作成 + ActivityLog 記録
- `PATCH /api/v1/members/:id`: 200 + 部分更新 + ActivityLog 記録
- 異常系: 422（バリデーション）, 404（存在しない ID）

---

## Phase 4: BE — WorkContracts API

### 4-1. WorkContractsController

`backend/app/controllers/api/v1/work_contracts_controller.rb`

- ネストルート: `/api/v1/members/:member_id/work_contract`（単数リソース）
- `show`: 勤務条件取得
- `create`: 勤務条件作成
- `update`: 勤務条件更新

### 4-2. Form / UseCase / Repo / Serializer / Policy

| ファイル | 責務 |
|---|---|
| `forms/v1/work_contract_form.rb` | hourly_wage >= 1, closing_day 1-31, etc. |
| `use_cases/v1/work_contracts/show_use_case.rb` | authorize + Repo |
| `use_cases/v1/work_contracts/create_use_case.rb` | authorize + transaction + Repo + ActivityLog |
| `use_cases/v1/work_contracts/update_use_case.rb` | authorize + transaction + Repo + ActivityLog |
| `repositories/work_contract_repository.rb` | find_by_member, save |
| `serializers/v1/work_contract_serializer.rb` | 全フィールド + member_name |
| `policies/work_contract_policy.rb` | show?: viewer_or_above?, create?/update?: editor_or_above? |

### 4-3. ルーティング追加

```ruby
resources :members, only: [:index, :create, :update] do
  resource :work_contract, only: [:show, :create, :update]
end
```

### 4-4. Request Spec

- `GET /members/:id/work_contract`: 200 / 404（未設定時）
- `POST /members/:id/work_contract`: 201 + 作成反映
- `PATCH /members/:id/work_contract`: 200 + 部分更新
- 異常系: 422, テナント分離

---

## Phase 5: BE — UserSettings API

### 5-1. UserSettingsController

`backend/app/controllers/api/v1/user_settings_controller.rb`

- **`set_project!` をスキップ**（個人設定はProject Dashboard非依存）
- `show`: 設定取得（未作成時は自動作成）
- `update`: テーマ更新

### 5-2. Form / UseCase / Serializer

| ファイル | 責務 |
|---|---|
| `forms/v1/user_settings_form.rb` | theme: ApiEnums::THEME の inclusion |
| `use_cases/v1/user_settings/show_use_case.rb` | PublicBaseUseCase（認可不要、認証のみ） |
| `use_cases/v1/user_settings/update_use_case.rb` | PublicBaseUseCase（認可不要、認証のみ） |
| `serializers/v1/user_settings_serializer.rb` | id, theme, updated_at |

### 5-3. ルーティング追加

```ruby
resource :user_settings, only: [:show, :update]
```

### 5-4. Request Spec

- `GET /api/v1/user_settings`: 200 + starfield デフォルト
- `PATCH /api/v1/user_settings`: 200 + テーマ変更反映
- 異常系: 422（無効なテーマキー）

---

## Phase 6: API Contract 再生成

```bash
make api-gen
```

- openapi.json 更新 → Orval で型・フック・MSW モック再生成
- BE: Skooma によるスキーマ検証が Request Spec で自動適用

---

## Phase 7: FE — 設定ページ基盤

### 7-1. ページ作成

`web/src/app/settings/page.tsx`（Server Component）

```tsx
// searchParams: ?tab=project | ?tab=personal
// デフォルト: project
export default async function SettingsPage({ searchParams }) {
  const params = await searchParams;
  const tab = params.tab === "personal" ? "personal" : "project";
  return <SettingsContent defaultTab={tab} />;
}
```

### 7-2. Feature モジュール構成

```
web/src/features/settings/
├── components/
│   ├── SettingsContent.tsx          # Client: タブ切替 + コンテンツ描画
│   ├── ProjectSettingsTab/
│   │   ├── index.tsx                # Project Dashboard設定タブ全体
│   │   ├── ProjectNameSection.tsx  # Project System Nameインライン編集
│   │   ├── MemberListSection.tsx    # メンバー一覧 + 追加ボタン
│   │   ├── MemberEditModal.tsx      # メンバー編集モーダル
│   │   ├── MemberAddModal.tsx       # メンバー追加モーダル
│   │   ├── WorkContractSection.tsx  # 勤務条件マスタ一覧
│   │   ├── WorkContractEditModal.tsx # 勤務条件編集モーダル
│   │   └── SettingsMenuSection.tsx  # メニュー（カテゴリ管理等へのリンク）
│   └── PersonalSettingsTab/
│       ├── index.tsx                # 個人設定タブ全体
│       ├── ThemeSection.tsx         # テーマ表示 + 変更ボタン
│       ├── ThemeSelectModal.tsx     # テーマ選択モーダル（プレビュー付き）
│       └── AccountSection.tsx       # Project Dashboard切替・ログアウト
├── hooks/
│   ├── useProjectNameEdit.ts       # Project System Nameインライン編集ロジック
│   ├── useMemberForm.ts             # メンバー追加/編集フォームロジック
│   ├── useWorkContractForm.ts       # 勤務条件フォームロジック
│   └── useThemeSelect.ts            # テーマ選択 + プレビューロジック
├── schemas/
│   ├── projectNameSchema.ts        # Project System Name Zod スキーマ
│   ├── memberFormSchema.ts          # メンバー Zod スキーマ
│   └── workContractFormSchema.ts    # 勤務条件 Zod スキーマ
└── __tests__/
    └── schemas/
        ├── projectNameSchema.test.ts
        ├── memberFormSchema.test.ts
        └── workContractFormSchema.test.ts
```

---

## Phase 8: FE — Project Dashboard設定タブ

### 8-1. Project System Nameインライン編集

- `usePatchApiV1ProjectsCurrent` で API 呼び出し
- インライン編集: 表示 → [編集] クリック → input + 保存/キャンセル
- Zod スキーマ: `name: z.string().min(1).max(50)`

### 8-2. メンバー管理

- `useGetApiV1Members` でメンバー一覧取得
- メンバーカード: 名前, ロール, User 紐付け状態
- 追加モーダル: `usePostApiV1Members`（name, role, email）
- 編集モーダル: `usePatchApiV1MembersId`（name, role）
- Zod スキーマ: name 1-50, role enum, email optional

### 8-3. 勤務条件マスタ

- WorkContract が設定済みのメンバーのみ表示
- 各カードに時給・交通費・締日・Due Dateを表示
- 編集モーダル: `usePatchApiV1MembersMemberIdWorkContract`
- Zod スキーマ: hourly_wage >= 1, transportation_fee >= 0, closing_day 1-31, etc.

### 8-4. メニューセクション

- カテゴリ管理・ItemLabel管理・支払い方法管理・アクティビティログへの遷移リンク
- 遷移先画面は本プランのスコープ外

---

## Phase 9: FE — 個人設定タブ

### 9-1. テーマ設定

- `useGetApiV1UserSettings` で現在のテーマ取得
- ThemeSelectModal: 12 テーマのグリッド表示、選択時にリアルタイムプレビュー（ThemeProvider 連携）
- 保存: `usePatchApiV1UserSettings`
- テーマラベル: `enum-labels.ts` の `Theme` を使用

### 9-2. アカウント

- Project Dashboard切替: project-select 画面/モーダルへの遷移
- ログアウト: 確認ダイアログ → Firebase Auth サインアウト → login 画面へリダイレクト

---

## Phase 10: テスト + Linter

### BE テスト

```bash
make test-up && make test-run   # RSpec 全件
```

- Request Spec: 各エンドポイントの正常系・異常系・スキーマ準拠
- Factory/Model Spec: バリデーション確認

### FE テスト

```bash
make web-test   # Vitest
```

- スキーマテスト: Baseline + Delta で各フォームスキーマを検証
- hook テスト: 必要に応じてカスタムフックのロジック検証

### Linter

```bash
cd web && npx next lint          # ESLint
cd backend && bundle exec rubocop  # RuboCop
```

---

## 実装順序まとめ

| # | Phase | 内容 | 依存 |
|---|---|---|---|
| 1 | DB Migration + Model | テーブル作成、モデル定義 | - |
| 2 | BE: Projects API | PATCH /projects/current | Phase 1 |
| 3 | BE: Members API | GET/POST/PATCH /members | Phase 1 |
| 4 | BE: WorkContracts API | GET/POST/PATCH /members/:id/work_contract | Phase 1, 3 |
| 5 | BE: UserSettings API | GET/PATCH /user_settings | Phase 1 |
| 6 | API Contract 再生成 | make api-gen | Phase 2-5 |
| 7 | FE: ページ基盤 | /settings ページ + feature モジュール | Phase 6 |
| 8 | FE: Project Dashboard設定タブ | Project System Name・メンバー・勤務条件・メニュー | Phase 7 |
| 9 | FE: 個人設定タブ | テーマ・アカウント | Phase 7 |
| 10 | テスト + Linter | 全テスト実行・Linter 通過 | Phase 2-9 |

---

## スコープ外

- カテゴリ管理・ItemLabel管理・支払い方法管理・アクティビティログの各画面
- Project Dashboard切替モーダル / project-select 画面
- メンバー招待メール送信機能（MVP では email を保持するのみ）
- GET /api/v1/projects（Project Dashboard一覧）、POST /api/v1/projects（Project Dashboard新規作成）
