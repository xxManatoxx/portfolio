# バックエンドアーキテクチャ移行設計

Service ベースの現行アーキテクチャを UseCase ベースの新アーキテクチャに移行する手順書。

updated_at: 2026-04-09

## 関連ドキュメント

- 新アーキテクチャ設計方針: [backend-architecture.md](docs/design/details/backend-architecture.md)
- 壁打ち議事録: [20260408_壁打ち_アーキテクチャ設計方針.md](docs/discussions/20260408_壁打ち_アーキテクチャ設計方針.md)
- effective_date 責務移行: [effective-date-migration.md](docs/design/details/effective-date-migration.md)（壁打ち議題 #15）。API 破壊的変更を含む。後方互換ステップ（4a→4b→4c）で段階的に移行

---

## 現行 → 新アーキテクチャの対比

```text
■ 現行（Service ベース）
Controller（authorize + Service呼び出し）→ Service（transaction + ロジック）→ Serializer or render json: Hash
※ ItemGroup は Serializer 経由、Dashboard は Hash 直接返却

■ 新（UseCase ベース）
Controller（交通整理のみ）→ UseCase（authorize + transaction + Repo/Finder/Query）→ Serializer
※ 全エンドポイントで Serializer 経由に統一
```

### 層の対応表

| 現行 | 新 | 変更内容 |
|------|-----|---------|
| Controller（authorize あり） | Controller（authorize なし） | Pundit 呼び出しを削除。UseCase に委譲 |
| Service（transaction + ロジック） | UseCase（orchestration） | 責務を UseCase + Repo/Query に分解 |
| - | Repo | Service 内の find / save を切り出し |
| - | Finder | AR Relation を返す絞り込みを切り出し（YAGNI: 必要時に作成） |
| - （Hash で返却） | Query + Value Object | 集計ロジックを切り出し、戻り値を型付け |
| Preloader（Controller で呼び出し） | Repo / Finder に統合 | eager load は'AR オブジェクトを返す層'に統合。Query は不要（集計のみ）。Preloader は削除 |
| Model | Model | 集計メソッドの一部を Query に移動 |
| Policy | Policy | 変更なし（呼び出し元が Controller → UseCase に変わるだけ） |
| Serializer | Serializer | Value Object 対応を追加。Dashboard は新規作成 |
| Form / Model / API Contract / FE | （effective_date 関連） | 別設計書を参照。BE Model で自動計算、FE は送信から除外 |

---

## 移行対象の棚卸し

### Service → UseCase

| 現行 Service | 新 UseCase | 基底クラス |
|-------------|-----------|-----------|
| `v1/item_groups/upsert_service.rb` | `v1/item_groups/upsert_use_case.rb` | PrivateBaseUseCase |
| `v1/item_groups/destroy_service.rb` | `v1/item_groups/destroy_use_case.rb` | PrivateBaseUseCase |
| `v1/dashboard_summary_service.rb` | `v1/dashboards/summary_use_case.rb` | PrivateBaseUseCase |
| `shared/firebase_auth_service.rb` | **移行しない**（認証基盤は UseCase の外） | - |

### Controller（認可の移動）

| Controller | 変更内容 |
|-----------|---------|
| `item_groups_controller.rb` | `authorize` 呼び出しを削除。`find_group!` を削除（Repo に移行）。UseCase に委譲 |
| `dashboards_controller.rb` | `authorize` 呼び出しを削除。UseCase に委譲 |
| `auth/registrations_controller.rb` | User 直接操作を UseCase に移行（PublicBaseUseCase 継承） |
| `application_controller.rb` | `after_action :verify_authorized` を削除（PrivateBaseUseCase で担保）。`rescue_from ActiveRecord::RecordNotFound` を追加 |

### 新規作成

| ファイル | 種別 | 内容 |
|---------|------|------|
| `app/use_cases/private_base_use_case.rb` | 基底クラス | Pundit::Authorization include、初期化、認可検証（call → execute パターン） |
| `app/use_cases/public_base_use_case.rb` | 基底クラス | 認可なしの公開操作用基底 |
| `app/repositories/item_group_repository.rb` | Repo | ItemGroup の find / find_with_items / save / destroy。Preloader 統合 |
| `app/queries/dashboard_summary_query.rb` | Query | DashboardSummaryService の集計ロジックを移植 |
| `app/values/v1/outlook.rb` | Value Object | 月末予想Current Status Balance（inflow / outflow / balance） |
| `app/values/v1/monthly_flow.rb` | Value Object | 月間収支フロー |
| `app/values/v1/category_outflow_summary.rb` | Value Object | カテゴリ別Outflow集計 |
| `app/values/activity_item.rb` | Value Object | ActivityLog の定型フォーマット（v1/ なし。API バージョン非依存） |
| `app/serializers/v1/dashboard_summary_serializer.rb` | Serializer | Dashboard のレスポンス整形（新規作成） |

### Model の整理

| メソッド | 現行 | 移行先 | 理由 |
|---------|------|--------|------|
| `Item.sum_value` | Model (scope) | **残す** | 単純な scope 集計。Query から呼ばれる部品 |
| `Item.net_value` | Model (scope) | **残す** | 同上 |
| `Item.category_outflow_totals` | Model (scope) | Query に移動 | 複数の集計を組み合わせた結果を返す。Value Object 化の対象 |
| `ItemGroup#total_value` | Model | **残す** | 自身の items だけで完結するドメインロジック |

---

## 移行フェーズ

### 前提

- 各フェーズ完了後に全 Spec が Green であることを確認する
- API のリクエスト / レスポンスを変更しない（内部リファクタリング）
- Request Spec が既に存在するため、振る舞いの担保がある

---

### Phase 0: 基盤構築

**目的:** PrivateBaseUseCase / PublicBaseUseCase と空ディレクトリを用意する。Controller の verify_authorized を削除する。

**作業:**

1. 基底クラスの作成
   - `app/use_cases/private_base_use_case.rb`
     - Pundit::Authorization include、初期化（member, project）、pundit_user override
     - call → execute パターンによる認可検証（`@_pundit_policy_authorized` チェック）
   - `app/use_cases/public_base_use_case.rb`
     - 認可なしの公開操作用基底
2. ディレクトリの作成
   - `app/use_cases/v1/`
   - `app/repositories/`
   - `app/values/v1/`
   - `app/queries/`
3. Controller の変更
   - `application_controller.rb` から `after_action :verify_authorized` を削除
   - `rescue_from ActiveRecord::RecordNotFound` を追加（Repo の `find_by!` 対応）
4. ActivityItem Value Object の作成
   - `app/values/activity_item.rb`（v1/ なし。API バージョン非依存）
5. autoload パスの確認（`config/application.rb` で `app/` 配下が自動読み込みされているか）

**Spec:**

- `spec/use_cases/private_base_use_case_spec.rb`
  - `pundit_user` が member を返すこと
  - 初期化時に member と project がセットされること
  - `execute` 内で `authorize` を呼ばないと `Pundit::AuthorizationNotPerformedError` が発生すること
- `spec/use_cases/public_base_use_case_spec.rb`
  - 引数なしで初期化できること
- `spec/values/activity_item_spec.rb`
  - 初期化: 全属性が正しく設定されること
  - 不変性: freeze されていること

**完了条件:** 既存の全 Spec が Green（破壊的変更なし）

---

### Phase 1: ItemGroup CRUD の移行

**目的:** 最も実装が厚い ItemGroup の Service → UseCase 移行を完了し、移行パターンを確立する。

**作業:**

1. **Repo の作成**
   - `app/repositories/item_group_repository.rb`
   - 初期化時に `project` を受け取る（テナントスコープ強制）
   - `find(id)` — `project.item_groups.find_by!(id: id)`
   - `find_with_items(id)` — `includes(PRELOAD_ASSOCIATIONS)` で eager load
   - `save(group)` — 保存後に Preloader 実行（Serializer 用）
   - `destroy(group)` — cascade で items も削除
   - **テナントスコープ制約**: 全メソッドで `project.item_groups` 経由。`ItemGroup.find(id)` 禁止
   - **Preloader 統合**: `V1::ItemGroupPreloader` の eager load を Repo に統合

2. **UseCase の作成**
   - `v1/item_groups/upsert_use_case.rb`（PrivateBaseUseCase 継承）
     - `execute` 内で `authorize` → transaction → Repo → ActivityItem で記録
   - `v1/item_groups/destroy_use_case.rb`（PrivateBaseUseCase 継承）
     - `execute` 内で `authorize` → transaction → Repo → ActivityItem で記録
   - `v1/item_groups/show_use_case.rb`（PrivateBaseUseCase 継承）
     - `execute` 内で `authorize` → Repo.find_with_items

3. **Controller の変更**
   - `item_groups_controller.rb` から `authorize` を削除
   - `find_group!` を削除（Repo に移行）
   - Service 呼び出しを UseCase 呼び出しに変更
   - Preloader 呼び出しを削除（Repo に統合済み）

4. **旧コードの削除**
   - `v1/item_groups/upsert_service.rb`
   - `v1/item_groups/destroy_service.rb`
   - `v1/item_group_preloader.rb`（Repo に統合済み）

**Spec:**

- `spec/repositories/item_group_repository_spec.rb`
  - `find`: project スコープ内の group を返すこと
  - `find`: 存在しない ID で `ActiveRecord::RecordNotFound` が発生すること
  - `find_with_items`: items を eager load して返すこと
  - `find_with_items`: 関連（category, payment_method 等）も preload されていること
  - `save`: group と items が保存されること
  - `save`: 保存後に associations が preload されていること
  - `destroy`: cascade で items も削除されること
  - テナント分離: 他テナントの group にアクセスできないこと
- `spec/use_cases/v1/item_groups/upsert_use_case_spec.rb`
  - 認可: editor 以上で実行可能。viewer は Pundit::NotAuthorizedError
  - 認可漏れ: authorize を呼ばない UseCase は AuthorizationNotPerformedError
  - 正常系: ItemGroup + Items が作成されること
  - 更新系: 既存 Items が置換されること
  - ActivityLog: ActivityItem で記録されること
  - トランザクション: 途中で例外発生時にロールバックされること
- `spec/use_cases/v1/item_groups/destroy_use_case_spec.rb`
  - 認可: admin のみ。editor は Pundit::NotAuthorizedError
  - 正常系: ItemGroup + Items が削除されること
  - ActivityLog: 記録されること
- `spec/use_cases/v1/item_groups/show_use_case_spec.rb`
  - 認可: viewer 以上で実行可能
  - items が preload されていること
- 既存の `spec/services/v1/item_groups/` は UseCase spec で置き換え後に削除
- 既存の `spec/requests/api/v1/item_groups_spec.rb` は変更なし（振る舞い不変）

**完了条件:** 全 Spec Green + Request Spec で API レスポンスが不変

---

### Phase 2: Dashboard の移行（Query + Value Object + Serializer 導入）

**目的:** 集計ロジックを Query + Value Object + Serializer に分離するパターンを確立する。

**作業:**

1. **Value Object の作成**
   - `app/values/v1/outlook.rb` — 月末予想Current Status Balance（inflow / outflow / balance）
   - `app/values/v1/monthly_flow.rb` — 月間収支フロー
   - `app/values/v1/category_outflow_summary.rb` — カテゴリ別Outflow集計

2. **Query の作成**
   - `app/queries/dashboard_summary_query.rb`
     - DashboardSummaryService の集計ロジックを移植
     - 戻り値を Value Object で返す

3. **Serializer の作成**
   - `app/serializers/v1/dashboard_summary_serializer.rb`（**新規作成**）
     - Value Object を受け取り、必要なフィールドのみをレスポンスに含める
     - 現行の Hash 構造との後方互換性を維持する

4. **UseCase の作成**
   - `v1/dashboards/summary_use_case.rb`（PrivateBaseUseCase 継承）
     - `execute` 内で `authorize` → DashboardSummaryQuery

5. **Model の整理**
   - `Item.category_outflow_totals` を Query に移動
   - `Item.sum_value` / `Item.net_value` は scope として残す（Query の部品）
   - `Arel.sql` の移植時にユーザー入力が混入しないことを確認する

6. **Controller の変更**
   - `dashboards_controller.rb` から `authorize` を削除
   - Service 呼び出しを UseCase 呼び出しに変更
   - `render json: result` を Serializer 経由に変更

7. **旧 Service の削除**
   - `v1/dashboard_summary_service.rb`

**Spec:**

- `spec/values/v1/outlook_spec.rb`
  - 初期化: inflow / outflow / balance が正しく設定されること
  - balance 計算: inflow - outflow であること
  - 不変性: freeze されていること（属性変更で例外が発生すること）
- `spec/values/v1/monthly_flow_spec.rb` — 同上のパターン
- `spec/values/v1/category_outflow_summary_spec.rb` — 同上のパターン
- `spec/queries/dashboard_summary_query_spec.rb`
  - 正常系: 当月/翌月の Outlook、月間/年間フロー、カテゴリ別集計が返ること
  - 境界値: データなしの月で balance = 0 であること
  - テナント分離: テナント内のデータのみ集計されること
  - 戻り値の型: Value Object のインスタンスであること
- `spec/use_cases/v1/dashboards/summary_use_case_spec.rb`
  - 認可: viewer 以上で実行可能
  - DashboardSummaryQuery を呼び出し、結果を返すこと
- 既存の `spec/services/v1/dashboard_summary_service_spec.rb` は Query spec で置き換え後に削除
- 既存の `spec/requests/api/v1/dashboards_spec.rb` は変更なし（振る舞い不変）

**完了条件:** 全 Spec Green + Request Spec で API レスポンスが不変

---

### Phase 3: Registrations の正規化

**目的:** Controller 内の直接操作を UseCase 経由に統一する。

**作業:**

1. **UseCase の作成**
   - `v1/auth/register_use_case.rb`（**PublicBaseUseCase** 継承）
   - `v1/auth/me_use_case.rb`（PrivateBaseUseCase 継承）

2. **Controller の変更**
   - `auth/registrations_controller.rb` から User 直接操作を削除
   - UseCase 呼び出しに変更

**Spec:**

- `spec/use_cases/v1/auth/register_use_case_spec.rb`
  - User が作成されること
  - 重複 firebase_uid でエラーになること
- `spec/use_cases/v1/auth/me_use_case_spec.rb`
  - 現在のユーザー情報を返すこと
- 既存の `spec/requests/api/v1/auth/registrations_spec.rb` は変更なし

**完了条件:** 全 Spec Green

---

### Phase 4: クリーンアップ

**目的:** 旧構造の残骸を削除し、新アーキテクチャを完成させる。

**作業:**

1. **旧ディレクトリの削除**
   - `app/services/v1/` を削除（`shared/` は残す）
   - `spec/services/v1/` を削除
   - `app/preloaders/` を削除（Phase 1 で Repo に統合済み）

2. **Controller の最終整理**
   - `include Pundit::Authorization` は残す（`rescue_from Pundit::NotAuthorizedError` のため）

3. **層ごとの README 設置**
   - `app/use_cases/README.md`（PrivateBaseUseCase / PublicBaseUseCase の説明 + v1/ の使い方）
   - `app/repositories/README.md`（テナントスコープ制約の明記）
   - `app/finders/README.md`
   - `app/queries/README.md`
   - `app/values/README.md`（v1/ namespace の説明を含む）

4. **Model Spec の追加**（移行とは独立だが、この機会に）
   - `spec/models/item_spec.rb` — sum_value / net_value / active scope / for_period scope
   - `spec/models/item_group_spec.rb` — total_value / siblings_of

5. **ルール・ドキュメントの最終確認**
   - `.claude/rules/backend/` が新アーキテクチャを反映していること
   - `backend-guidelines` skill が最新であること
   - Repo のテナントスコープ制約がルールに記載されていること

**完了条件:** 全 Spec Green。最終的な Spec ディレクトリ構成:

```text
spec/
├── use_cases/
│   ├── private_base_use_case_spec.rb
│   ├── public_base_use_case_spec.rb
│   └── v1/
│       ├── item_groups/
│       │   ├── upsert_use_case_spec.rb
│       │   ├── destroy_use_case_spec.rb
│       │   └── show_use_case_spec.rb
│       ├── dashboards/
│       │   └── summary_use_case_spec.rb
│       └── auth/
│           ├── register_use_case_spec.rb
│           └── me_use_case_spec.rb
├── repositories/
│   └── item_group_repository_spec.rb
├── queries/
│   └── dashboard_summary_query_spec.rb
├── values/
│   ├── activity_item_spec.rb
│   └── v1/
│       ├── outlook_spec.rb
│       ├── monthly_flow_spec.rb
│       └── category_outflow_summary_spec.rb
├── models/
│   ├── item_spec.rb
│   └── item_group_spec.rb
├── forms/v1/          （既存のまま）
├── policies/          （既存のまま）
└── requests/          （既存のまま）
```

---

## 移行の原則

1. **全フェーズで API レスポンスを変更しない** — 内部リファクタリングに徹する。Request Spec が振る舞いの回帰テスト
2. **各フェーズ完了後に全 Spec Green** — Red のまま次のフェーズに進まない
3. **旧 Service Spec → UseCase Spec の書き換え** — テストケースの内容は再利用し、呼び出し先を変更
4. **Finder は必要になるまで作らない** — 現時点で Finder が必要なユースケースがないため YAGNI
5. **shared/ の Service は移行しない** — FirebaseAuthService は認証基盤であり UseCase パターンに適さない
6. **Repo は必ずテナントスコープ経由** — `project.item_groups` 経由でリソース取得。直接 `ItemGroup.find(id)` は禁止（BOLA 防止）
7. **effective_date 責務移行は別設計書** — UseCase 移行とは独立の機能変更。並行して進行可能
