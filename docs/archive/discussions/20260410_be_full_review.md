---
status: archived( 全体まとめたため )
review_type: code
---

# 20260410_BE 全体コードレビュー

本ドキュメントは、backend/ 全体のコードレビュー記録です。6領域（Controllers & Auth / Models & Policies / UseCases & Concerns / Repositories & Queries / Forms & Serializers & Values / Config & Infrastructure）を並列レビューし、統合した結果です。

---

## 対象

- **種別**: code
- **対象リンク**: [backend/](../../backend/)
- **レビュアー**: reviewer-backend (x6 agents)
- **レビュー日**: 2026-04-10

---

## 総合判定

| 判定 | 説明 |
|------|------|
| ✅ Approve | 指摘なし、またはすべて軽微 |
| ⚠️ Request Changes | 必須対応あり（マージ・採用前に修正が必要） |
| 💬 Comment | 任意対応（修正は必須ではないが改善余地あり） |

**判定**: ⚠️ Request Changes

**総評**:
レイヤードアーキテクチャの責務分離は前回レビュー（20260409）から大幅に改善されており、Controller の薄さ・Repo 経由の永続化・Base UseCase の認可漏れ検知など基盤設計は堅実。一方で、(1) セキュリティ基盤（CORS / rack-attack / require_tenant）の未設定、(2) テストカバレッジの大きな穴（Model Spec 3/14、Form Spec 3/8、Serializer Spec 0/9）、(3) Request Spec の異常系 OpenAPI スキーマ検証の欠落、(4) UseCase 内での Model 直接構築（Repo build メソッド未整備）が主要な改善点。

---

## 指摘一覧

**カラム定義**:
- `対応済`: コードまたは設計への反映完了で `[x]` にする
- `重要度`: 🔴 必須 / 🟡 推奨 / 🔵 任意
- `#`: 指摘番号

### セキュリティ基盤

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 1 | 🔴 | CORS 設定が未有効化 | 環境変数で origin を指定して有効化 |
| [ ] | 2 | 🔴 | rack-attack 初期化ファイルが未作成 | 認証エンドポイントの throttle を最低限設定 |
| [ ] | 3 | 🔴 | acts_as_tenant の require_tenant が無効 | 本番・テスト環境で有効化。公開エンドポイントは明示的スキップ |

### エラーハンドリング

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 4 | 🔴 | エラーレスポンス形式の不統一 | FormValidatable と render_error の形式を統一 |

### モデル・データ整合性

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 5 | 🔴 | Project に has_many :activity_logs が欠落 | アソシエーション追加 + FK に ON DELETE CASCADE |
| [ ] | 6 | 🔴 | Category / PaymentMethod の dependent オプション欠落 | dependent: :restrict_with_error を明示 |
| [ ] | 7 | 🟡 | OutflowLabel の dependent オプション欠落 | dependent: :nullify を明示（DB 側は ON DELETE nullify 済） |
| [ ] | 8 | 🟡 | ProjectMembership に acts_as_tenant が未適用 | 設計意図を確認し、適用またはコメント明記 |
| [ ] | 9 | 🟡 | categories に (project_id, name, item_type) 一意制約がない | ユニークインデックス追加 |
| [ ] | 10 | 🟡 | members に (project_id, user_id) 一意制約がない | 部分ユニークインデックス追加（user_id IS NOT NULL） |

### UseCase・Concern のアーキテクチャ

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 11 | 🔴 | UseCase 内で Model を直接 new している（6箇所） | Repo に build メソッドを追加し委譲 |
| [ ] | 12 | 🔴 | ActivityLoggable 内で ActivityLog.new を直接呼んでいる | ActivityLogRepository に build_and_persist を追加 |
| [ ] | 13 | 🟡 | ItemGroups Create/Update の build_items が重複 | 共通化（concern または Repo に統合） |
| [ ] | 14 | 🔴 | UserSettings UseCase が PublicBaseUseCase を継承 | PrivateBaseUseCase に移行する |
| [ ] | 15 | 🟡 | ActivityLoggable の actor 解決で毎回 MemberRepository を生成 | member から直接 name を取得するか、キャッシュ |
| [ ] | 16 | 🟡 | Items::IndexUseCase が Hash を返している | Value Object（PaginatedResult 等）で返す |
| [ ] | 17 | 🔵 | ActivityLoggable の "システム" がマジック文字列 | 定数化 |

### Forms・入力検証

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 18 | 🔴 | ItemSearchForm の SORT_OPTIONS が ApiEnums と二重管理 | ApiEnums::ENTRY_SORT を参照する形に変更 |
| [ ] | 19 | 🔴 | ItemSearchForm の effective_date_before にフォーマット検証がない | 日付フォーマットバリデーション追加 |
| [ ] | 20 | 🟡 | CreateMemberForm で role のデフォルトが "admin" | セキュリティ懸念。UseCase 側でデフォルト制御 |

### Serializers

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 21 | 🔴 | ItemInGroup/ItemSummary Serializer で手動ハッシュ展開 | Alba の association 機能を使用。重複も解消 |
| [ ] | 22 | 🟡 | DashboardSummarySerializer で category_outflows を .map 展開 | CategoryOutflowSummarySerializer を新設 |
| [ ] | 23 | 🟡 | AuthResultSerializer が Alba 未使用 | Alba::Resource に統一 |
| [ ] | 24 | 🟡 | ProjectSerializer で obj.members.size が N+1 リスク | counter_cache または includes 保証 |
| [ ] | 25 | 🟡 | MemberSerializer で obj.work_contract.present? が N+1 リスク | includes(:work_contract) を Finder 側で保証 |

### Repositories・Queries

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 26 | 🔴 | DashboardSummaryQuery が v1/ Value Object に直接依存 | バージョン非依存 Value に移すか、Query を v1/ に移動 |
| [ ] | 27 | 🟡 | ItemFinder の Date.parse に例外ハンドリングなし | Form 側で検証済みを確認。#19 対応で解消見込み |

### テストカバレッジ

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 28 | 🟡 | Serializer Spec が 0 件（9 Serializer） | Request Spec + Skooma で基本カバー済。nil 関連の条件分岐のみ検討 |
| [ ] | 29 | 🟡 | Model Spec が 3/14 モデルのみ | ドメインロジックを持つモデル（CreditCard / UserSetting）の Public メソッドのみテスト |
| [ ] | 30 | 🔴 | Form Spec が 3/8 のみ（5件欠落） | 全 Form Spec を作成。WorkContractForm の境界値を重点 |
| [ ] | 31 | 🔴 | MemberFinder Spec が存在しない | eager load / テナント分離 / ソート順の検証 |
| [ ] | 32 | 🔴 | Request Spec の異常系で OpenAPI スキーマ検証が欠落（6件） | registrations / items / members / projects / user_settings / work_contracts |
| [ ] | 33 | 🔴 | テナント分離 shared_examples が未整備 | spec/support/shared_examples/isolated_resource.rb を作成 |
| [ ] | 34 | 🟡 | UseCase Spec で認可エラーテストが一部欠落 | summary / item_groups show / work_contracts show |
| [ ] | 35 | 🟡 | UseCase Spec でトランザクションロールバックテストが一部欠落 | register / members update / projects update / work_contracts update |
| [ ] | 36 | 🟡 | ItemFinder Spec で payment_method_id / outflow_label_id / effective_date_before フィルタ未検証 | 各フィルタの context 追加 |
| [ ] | 37 | 🟡 | Request Spec で認証なし 401 テストが members / user_settings で欠落 | 認証テスト追加 |
| [ ] | 38 | 🟡 | Request Spec でテナント分離テストが大半のリソースで欠落 | #33 の shared_examples 導入後に適用 |
| [ ] | 39 | 🟡 | ItemGroupPolicy Spec で nil membership テストが欠落 | 他 Policy Spec と統一 |
| [ ] | 40 | 🟡 | Item モデルのバリデーションテスト欠落 | value > 0 の境界値テスト等を追加 |
| [ ] | 41 | 🟡 | item_groups index / bulk の Request Spec が存在しない | Request Spec 追加 |

### 悲観ロック・排他制御（追加調査）

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 52 | 🔴 | ItemGroups::UpdateUseCase で Lost Update | 悲観ロック（find を tx 内 + FOR UPDATE） |
| [ ] | 53 | 🔴 | ItemGroups::DestroyUseCase で削除・更新の競合 | 悲観ロック（find を tx 内 + FOR UPDATE） |
| [ ] | 54 | 🟡 | Auth::RegisterUseCase で RecordNotUnique が 500 | rescue → 既存ユーザーを返す |
| [ ] | 55 | 🟡 | WorkContracts::CreateUseCase で RecordNotUnique が 500 | rescue → 409 Conflict |
| [ ] | 56 | 🟡 | Members::UpdateUseCase で Lost Update | 楽観ロック（lock_version）を検討 |
| [ ] | 57 | 🟡 | WorkContracts::UpdateUseCase で Lost Update | 楽観ロック（lock_version）を検討 |
| [ ] | 58 | 🔵 | Projects::UpdateUseCase で Lost Update | 楽観ロック。頻度極めて低く優先度低 |

### 設定・インフラ

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 42 | 🟡 | application.rb で time_zone 未設定 | config.time_zone = "Tokyo" |
| [ ] | 43 | 🟡 | application.rb で UUID ジェネレータ設定がない | generators { g.orm :active_record, primary_key_type: :uuid } |
| [ ] | 44 | 🟡 | FirebaseAuthenticator のキャッシュがスレッドセーフでない | Mutex で排他制御 |
| [ ] | 45 | 🟡 | テスト規約のメタデータ名と実装が不一致 | workspace vs authenticated_project を統一 |
| [ ] | 46 | 🟡 | Item Factory のテナント不整合リスク | item_group / category が project を参照するよう修正 |
| [ ] | 47 | 🔵 | render_error の type URI がプレースホルダー | 本番前に適切なエラー URI に変更 |
| [ ] | 48 | 🔵 | health_check の version がハードコード | 環境変数またはファイルから取得 |
| [ ] | 49 | 🟡 | FirebaseAuthenticator のキャッシュ有効期間が固定 | Cache-Control: max-age に従う実装に変更 |
| [ ] | 50 | 🔵 | spec_helper.rb の config.order = :random が無効 | 有効化してテスト順序依存を検出 |
| [ ] | 51 | 🔵 | bcrypt gem の使用箇所が不明 | 不要なら除去 |

---

## 指摘詳細

### 1. CORS 設定が未有効化

- **重要度**: 🔴 必須
- **箇所**: `backend/config/initializers/cors.rb` 全体
- **指摘内容**:
  CORS 設定が全てコメントアウトされている。本番デプロイ時にフロントエンドからのリクエストが CORS エラーで拒否される。また、急いで `"*"` を設定してしまうリスクがある。
- **改善案**:
  ```ruby
  Rails.application.config.middleware.insert_before 0, Rack::Cors do
    allow do
      origins ENV.fetch("CORS_ALLOWED_ORIGINS", "http://localhost:3000").split(",")
      resource "*",
        headers: :any,
        methods: [:get, :post, :patch, :delete, :options, :head]
    end
  end
  ```
- **対応内容**:

### 2. rack-attack 初期化ファイルが未作成

- **重要度**: 🔴 必須
- **箇所**: `backend/config/initializers/`（rack_attack.rb が存在しない）
- **指摘内容**:
  Gemfile に `gem "rack-attack"` があるが、初期化ファイルが存在しない。認証エンドポイントにレートリミットが一切適用されていない。
- **改善案**:
  ```ruby
  # config/initializers/rack_attack.rb
  Rack::Attack.throttle("api/auth", limit: 10, period: 60) do |req|
    req.ip if req.path.start_with?("/api/v1/auth")
  end
  ```
- **対応内容**:

### 3. acts_as_tenant の require_tenant が無効

- **重要度**: 🔴 必須
- **箇所**: `backend/config/initializers/acts_as_tenant.rb:2`
- **指摘内容**:
  `config.require_tenant = true` がコメントアウトされており、テナントスコープなしのクエリが許容される。テナント分離の保証が弱い。
- **改善案**:
  本番・テスト環境で `require_tenant = true` を有効化。公開エンドポイント（auth/me, auth/registrations）では `set_current_tenant_through_filter` で明示的にスキップする。
- **対応内容**:

### 4. エラーレスポンス形式の不統一

- **重要度**: 🔴 必須
- **箇所**: `backend/app/controllers/concerns/form_validatable.rb:6`
- **指摘内容**:
  `validate_form!` のエラーレスポンス `{ errors: [...] }` が、`render_error` の RFC 7807 風形式 `{ type, title, status, detail }` と不統一。クライアント側で 2 種類のエラーパーサーが必要になる。
- **改善案**:
  どちらかの形式に統一する。推奨は RFC 7807 形式に寄せ、バリデーションエラーの details を `errors` フィールドとして含める。
  →　docs/discussions/20260410_error_handling_infra.md　ここに通ずるかも
- **議論**:
  [error_handling_infra.md](./20260410_error_handling_infra.md) の議題 #1'ErrorHandling Concern 抽出'と同根。同ドキュメントで `render_error` に `field_errors:` オプションを追加し `FormValidatable` を統一する改修案が既に検討されている。本指摘の対応は error_handling_infra.md の決定に従って実装する。**重複して別々に対応しないこと**。
- **対応内容**:

### 5. Project に has_many :activity_logs が欠落

- **重要度**: 🔴 必須
- **箇所**: `backend/app/models/project.rb:10-18`
- **指摘内容**:
  ActivityLog は `belongs_to :project` を持ち FK もあるが、Project 側にアソシエーションがない。Project 削除時に FK 違反エラーが発生する（ON DELETE 未指定）。
- **改善案**:
  `has_many :activity_logs, dependent: :destroy` を追加。FK に `on_delete: :cascade` を追加するマイグレーション実行。
- **対応内容**:

### 6. Category / PaymentMethod の dependent オプション欠落

- **重要度**: 🔴 必須
- **箇所**: `backend/app/models/category.rb:27`, `backend/app/models/payment_method.rb:26`
- **指摘内容**:
  FK で `ON DELETE => restrict` が設定されているが、Rails 側で `dependent` が未指定。削除時に DB エラーが直接発生し、Rails のバリデーションエラーとして制御できない。
- **改善案**:
  `has_many :items, dependent: :restrict_with_error` に変更。
- **対応内容**:

### 7. OutflowLabel の dependent オプション欠落

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/models/outflow_label.rb:25`
- **指摘内容**:
  FK は `ON DELETE => nullify` で DB 側は安全だが、Rails 側で `dependent` が未明示。意図がコードから読み取れない。
- **改善案**:
  `has_many :items, dependent: :nullify` を明示。
- **対応内容**:

### 8. ProjectMembership に acts_as_tenant が未適用

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/models/project_membership.rb:23-32`
- **指摘内容**:
  `project_id` を持つが acts_as_tenant が未適用。Repo 経由のスコープ強制が前提だが、他のテナントスコープ対象モデルと不整合。User の所属一覧取得でテナント横断が必要な場合は意図をコメントで明記すべき。
- **改善案**:
  設計意図を確認し、`acts_as_tenant :project` の追加またはコメント追記。
- **対応内容**:

### 9. categories に一意制約がない

- **重要度**: 🟡 推奨
- **箇所**: `backend/db/schema.rb:31-40`
- **指摘内容**:
  同一Project Dashboard内で同じ item_type の同名カテゴリが作成できてしまう。
- **改善案**:
  `add_index :categories, [:project_id, :name, :item_type], unique: true`
- **対応内容**:

### 10. members に一意制約がない

- **重要度**: 🟡 推奨
- **箇所**: `backend/db/schema.rb:97-106`
- **指摘内容**:
  同一Project Dashboard内で同じユーザーが複数の member レコードを持てる状態。
- **改善案**:
  `add_index :members, [:project_id, :user_id], unique: true, where: "user_id IS NOT NULL"`
- **対応内容**:

### 11. UseCase 内で Model を直接 new している（6箇所）

- **重要度**: 🔴 必須
- **箇所**:
  - `backend/app/use_cases/v1/auth/register_use_case.rb:19` — `User.new(...)`
  - `backend/app/use_cases/v1/auth/register_use_case.rb:21` — `user.build_user_setting(...)`
  - `backend/app/use_cases/v1/item_groups/create_use_case.rb:19` — `Item.new(...)`
  - `backend/app/use_cases/v1/item_groups/update_use_case.rb:38-43` — `Item.new(...)`
  - `backend/app/use_cases/v1/members/create_use_case.rb:19-22` — `Member.new(...)`
  - `backend/app/use_cases/v1/work_contracts/create_use_case.rb:21` — `WorkContract.new(...)`
- **指摘内容**:
  アーキテクチャ規約では永続化操作は Repo 経由。Model の new も Repo の `build` メソッドに統合すべき。UseCase が属性マッピングの詳細を知りすぎている。
- **改善案**:
  各 Repository に `build(attributes)` メソッドを追加し、Model 構築を委譲する。
  確かに
- **対応内容**:

### 12. ActivityLoggable 内で ActivityLog.new を直接呼んでいる

- **重要度**: 🔴 必須
- **箇所**: `backend/app/use_cases/concerns/activity_loggable.rb:16`
- **指摘内容**:
  ActivityItem Value Object 経由の設計は良いが、`ActivityLog.new` の構築が Concern 内にあり Repo の責務外。
- **改善案**:
  `ActivityLogRepository` に `build_and_persist(activity_item)` を追加し、Model 構築と保存を Repo 内に閉じ込める。
- **対応内容**:

### 13. ItemGroups Create/Update の build_items が重複

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/use_cases/v1/item_groups/create_use_case.rb:30-43`, `update_use_case.rb:33-46`
- **指摘内容**:
  `build_items` / `build_item` メソッドが完全に重複。
- **改善案**:
  共通 concern に抽出するか、Repo の build メソッドに統合（#11 対応と合わせて）。
- **対応内容**:

### 14. UserSettings UseCase が PublicBaseUseCase を継承

- **重要度**: 🔴 必須（レビュー議論で引き上げ）
- **箇所**: `backend/app/use_cases/v1/user_settings/show_use_case.rb:3`, `update_use_case.rb:3`
- **指摘内容**:
  ログイン済みユーザーのみが利用する操作だが、`PublicBaseUseCase` を継承しており認可チェックの自動検知（`AuthorizationNotPerformedError`）が働かない。規約上 `PublicBaseUseCase` は'ユーザー登録・お問い合わせ等の公開操作'用。
- **改善案**:
  `PrivateBaseUseCase` に移行する。UserSettings は project スコープではなく user スコープだが、認証済みユーザーの操作であることは明確なので `PrivateBaseUseCase` が適切。UserSettingPolicy を新設し、本人の設定のみ操作可能とする認可を追加する。
  →　これはおかしいので直すべき
- **議論**:
  オーナーコメント: 'これはおかしいので直すべき'→ 重要度を 🟡 推奨 → 🔴 必須 に引き上げ。認可の仕組みが構造的に外れている状態は設計上の欠陥であり、早期に対応する。
- **対応内容**:

### 15. ActivityLoggable の actor 解決ロジックが冗長

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/use_cases/concerns/activity_loggable.rb:5-6`
- **指摘内容**:
  毎回 `MemberRepository.new(project:).lookup_by_user(user)` を実行。UseCase の `@member` で既に保持しているはずの情報を再検索している。
- **改善案**:
  `member` から直接 name を取得するか、初期化時に actor_name を解決してキャッシュ。
- **対応内容**:

### 16. Items::IndexUseCase が Hash を返している

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/use_cases/v1/items/index_use_case.rb:18`
- **指摘内容**:
  `{ pagy: pagy_obj, items: items }` で Hash を返している。型安全性の観点から Value Object で返すべき。
- **改善案**:
  `V1::PaginatedItems` 等の Value Object を定義。
- **対応内容**:

### 17. ActivityLoggable の "システム" がマジック文字列

- **重要度**: 🔵 任意
- **箇所**: `backend/app/use_cases/concerns/activity_loggable.rb:9`
- **指摘内容**:
  `actor&.name || "システム"` のフォールバック値がマジック文字列。
- **改善案**:
  定数化（例: `ActivityItem::DEFAULT_ACTOR_NAME`）。
- **対応内容**:

### 18. ItemSearchForm の SORT_OPTIONS が ApiEnums と二重管理

- **重要度**: 🔴 必須
- **箇所**: `backend/app/forms/v1/item_search_form.rb:6`
- **指摘内容**:
  `SORT_OPTIONS` を独自定義しているが、`enums.json` に `ItemSort` が定義済み（`ApiEnums::ENTRY_SORT`）。Single Source of Truth が崩れている。
- **改善案**:
  `SORT_OPTIONS` を削除し、`validates :sort, inclusion: { in: ApiEnums::ENTRY_SORT }` に変更。
- **対応内容**:

### 19. ItemSearchForm の effective_date_before にフォーマット検証がない

- **重要度**: 🔴 必須
- **箇所**: `backend/app/forms/v1/item_search_form.rb:19`
- **指摘内容**:
  Finder 層で `Date.parse` を直接呼んでおり、不正な文字列で 500 エラーになる可能性。入力の形式検証は Form の責務。
- **改善案**:
  `validates :effective_date_before, format: { with: /\A\d{4}-\d{2}-\d{2}\z/ }, allow_blank: true`
- **対応内容**:

### 20. CreateMemberForm で role のデフォルトが "admin"

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/forms/v1/create_member_form.rb:21`
- **指摘内容**:
  `self.role = role.presence || "admin"` でデフォルト値を Form で設定。role パラメータ未送信時に暗黙的に admin 権限が付与される。
- **改善案**:
  Form ではデフォルトを設定せず、UseCase 側で `form.role || "admin"` として制御。
- **対応内容**:

### 21. ItemInGroup / ItemSummary Serializer で手動ハッシュ展開

- **重要度**: 🔴 必須
- **箇所**: `backend/app/serializers/v1/item_in_group_serializer.rb:20-33`, `item_summary_serializer.rb:16-29`
- **指摘内容**:
  `payment_method` / `outflow_label` / `member` を `attribute` ブロック内で手動ハッシュ展開。Alba の `association` を使うべき。2 Serializer で同パターンが重複（DRY 違反）。`category` は正しく `association` を使っているのに不統一。
- **改善案**:
  ```ruby
  association :payment_method do
    attributes :id, :name, :method_type
  end
  association :outflow_label do
    attributes :id, :name
  end
  association :member do
    attributes :id, :name
  end
  ```
- **対応内容**:

### 22. DashboardSummarySerializer で category_outflows を .map 展開

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/serializers/v1/dashboard_summary_serializer.rb:30-37`
- **指摘内容**:
  `.map` でハッシュ配列を構築。Alba の `association` またはネスト Serializer で表現すべき。
- **改善案**:
  `V1::CategoryOutflowSummarySerializer` を作成し `association` で定義。
- **対応内容**:

### 23. AuthResultSerializer が Alba 未使用

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/serializers/v1/auth_result_serializer.rb:1-11`
- **指摘内容**:
  独自の `serialize` メソッドで実装。他の全 Serializer は Alba を使用しており一貫性がない。
- **改善案**:
  Alba::Resource を include した形式に統一。
- **対応内容**:

### 24. ProjectSerializer で N+1 リスク

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/serializers/v1/project_serializer.rb:7-9`
- **指摘内容**:
  `obj.members.size` でアソシエーション未ロード時に COUNT クエリが発行される可能性。
- **改善案**:
  `counter_cache` の利用、または `includes(:members)` を Finder 側で保証。
- **対応内容**:

### 25. MemberSerializer で N+1 リスク

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/serializers/v1/member_serializer.rb:11-13`
- **指摘内容**:
  `obj.work_contract.present?` で work_contract が eager load されていない場合に N+1。
- **改善案**:
  Finder 側で `includes(:work_contract)` を適用。
- **対応内容**:

### 26. DashboardSummaryQuery が v1/ Value Object に直接依存

- **重要度**: 🔴 必須
- **箇所**: `backend/app/queries/dashboard_summary_query.rb:18,31,36,49`
- **指摘内容**:
  Query は v1/ 名前空間を持たない（API バージョン非依存）にもかかわらず、`V1::DashboardSummary` / `V1::Outlook` / `V1::MonthlyFlow` / `V1::CategoryOutflowSummary` を直接生成。開放/閉鎖原則に反する。
- **改善案**:
  (A) Value Object をバージョン非依存にする（v1/ を外す）か、(B) Query を v1/ に移動。規約上は (A) が適切。YAGNI 観点で方向性だけ決めて後回しも可。
- **対応内容**:

### 27. ItemFinder の Date.parse に例外ハンドリングなし

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/finders/v1/item_finder.rb:36,73`
- **指摘内容**:
  不正な日付文字列で `Date::Error` が発生する。Form 側で検証済みなら問題ないが、#19 の対応が前提。
- **改善案**:
  #19 の Form バリデーション追加で解消見込み。Form を経由しない呼び出しがないか確認。
- **対応内容**:

### 28. Serializer Spec が 0 件

- **重要度**: 🟡 推奨（レビュー議論で引き下げ）
- **箇所**: `backend/spec/serializers/` ディレクトリが存在しない
- **指摘内容**:
  9 つの Serializer に対して Spec が1つもない。レスポンス形状の保証がなく、フィールド追加・削除時の退行リスクが高い。
  →　これはある意味Requestスペックで担保している認識で、わざわざSerializersのテストをするか？がまず議論だと思いました
- **議論**:
  オーナーコメント: 'Request Spec で担保している認識。わざわざ Serializer テストをするか？が議論'

  **結論: 重要度を 🔴→🟡 に引き下げ。** 理由:
  - Request Spec + Skooma（OpenAPI スキーマ検証）で正常系のレスポンス形状は間接的に検証されている
  - Serializer 単体テストは'出力形状の退行防止'が主目的だが、OpenAPI スキーマ検証が同等の役割を果たしている
  - ただし **Request Spec でカバーしにくい箇所** がある:
    - オプショナル関連が nil の場合の条件分岐（payment_method / outflow_label / member が nil → キーが `null` で返るか、キー自体が消えるか）
    - `ItemInGroupSerializer` と `ItemSummarySerializer` の手動ハッシュ展開部分（#21 の対応で Alba association に変えれば解消）
  - 上記の nil ケースは Request Spec に nil 関連のテストデータを追加することでもカバー可能
- **改善案**:
  Serializer 単体テストの一括作成は不要。代わりに: (1) #21 の Alba association 統一で手動展開を解消、(2) Request Spec にオプショナル関連が nil のケースを追加。
- **対応内容**:

### 29. Model Spec が 3/14 モデルのみ

- **重要度**: 🟡 推奨（レビュー議論で引き下げ・対象を絞り込み）
- **箇所**: `backend/spec/models/`（item, item_group, payment_method のみ）
- **指摘内容**:
  14 モデル中 3 つしかテストがない。特に CreditCard の `calculate_effective_date`（間接テストのみ）、UserSetting の theme アクセサ、WorkContract のバリデーションが未テスト。
  そもそもWorkContract等のドメイン処理の無いものはテストの使用が無いし、リレーション確認などはRails機能の再テストなので、不要では？バリデーションテストも正直ここの層で厚くするべきか？も気になる　→　ここで弾けないとまずいのであればそもそもDBテーブル設計が問題な気もする（と考えるとそもそもModelバリデーションはあくまでドメインとしてどういう形式か？等のバリデーションは必須ですが、必須とかNilチェックとかそういうレベルはDBに任せても良いかも、テーブル設計でちゃんと型、必須、デフォルト値、制約等を入れておけばそれで良いのではと思いました）
  CreditCard、UserSetting等は処理があるので、Publicメソッドのテストはするべき
- **議論**:
  オーナーコメント要旨: 'ドメイン処理のないモデルのテストは不要。リレーション確認は Rails 機能の再テスト。バリデーションも DB 制約（型・必須・デフォルト値・制約）でカバーできるレベルは DB に任せるべき。CreditCard / UserSetting 等の処理があるモデルの Public メソッドのみテストすべき'

  **結論: 重要度を 🔴→🟡 に引き下げ、対象を絞り込む。** 理由:
  - **テスト方針の整理**:
    - **DB 制約で担保するもの**: presence（NOT NULL）、型、外部キー、一意性 → Model バリデーションのテストは冗長
    - **ドメインバリデーション**: `value > 0`（整数制約）、`format` 検証、カスタムバリデーション → テストすべき。ただしこれは Form 層でテスト済みであれば Model 層では不要
    - **ドメインロジック（Public メソッド）**: `CreditCard#calculate_effective_date`、`UserSetting#theme=` / `#theme`、`Item.sum_value` / `.net_value` / `.for_period` → **テスト必須**
  - **テスト不要と判断するモデル**: User, Project, ProjectMembership, Member, Category, OutflowLabel, WorkContract, ActivityLog（ドメインロジックの Public メソッドがない）
  - **テスト必要と判断するモデル**: CreditCard（`calculate_effective_date` の直接テスト）、UserSetting（`theme` / `theme=` アクセサ）
  - Item の `sum_value` / `net_value` / `for_period` は既存の item_spec.rb でカバー済み
- **改善案**:
  CreditCard と UserSetting の Public メソッドのテストのみ追加。その他のモデルは Spec 不要。
- **対応内容**:

### 30. Form Spec が 3/8 のみ（5件欠落）

- **重要度**: 🔴 必須
- **箇所**: 以下の Spec が存在しない
  - `spec/forms/v1/project_form_spec.rb`
  - `spec/forms/v1/create_member_form_spec.rb`
  - `spec/forms/v1/update_member_form_spec.rb`
  - `spec/forms/v1/user_settings_form_spec.rb`
  - `spec/forms/v1/work_contract_form_spec.rb`
- **指摘内容**:
  WorkContractForm の数値範囲境界値、CreateMemberForm のデフォルト role、UpdateMemberForm の at_least_one_field バリデーションが未テスト。
- **改善案**:
  全 Form Spec を作成。境界値テストを重点的に。
  これは確かにやるべき
- **対応内容**:

### 31. MemberFinder Spec が存在しない

- **重要度**: 🔴 必須
- **箇所**: `backend/spec/finders/v1/member_finder_spec.rb` が存在しない
- **指摘内容**:
  `V1::MemberFinder` の実装はあるが Spec がない。eager load（work_contract）の検証とテナント分離の検証が必要。
- **改善案**:
  call の返却値、eager load 確認、ソート順、テナント分離を検証する Spec を作成。
  これもちゃんとテストが必要
- **対応内容**:

### 32. Request Spec の異常系で OpenAPI スキーマ検証が欠落

- **重要度**: 🔴 必須
- **箇所**:
  - `spec/requests/api/v1/auth/registrations_spec.rb` — 全体
  - `spec/requests/api/v1/items_spec.rb:101-126` — 異常系
  - `spec/requests/api/v1/members_spec.rb:43-60,82-91` — 異常系
  - `spec/requests/api/v1/projects_spec.rb:26-43` — 異常系
  - `spec/requests/api/v1/user_settings_spec.rb:53-62` — 異常系
  - `spec/requests/api/v1/work_contracts_spec.rb:67-75` — 異常系
- **指摘内容**:
  正常系では `conform_schema` が適用されているが、異常系（422, 404, 401）で `conform_response_schema` が呼ばれていない。registrations_spec は正常系も含め一切なし。
- **改善案**:
  全 Request Spec の全レスポンスパスで OpenAPI スキーマ検証を追加。
  これも必要
- **対応内容**:

### 33. テナント分離 shared_examples が未整備

- **重要度**: 🔴 必須
- **箇所**: `backend/spec/support/shared_examples/` ディレクトリが存在しない
- **指摘内容**:
  テスト規約で `it_behaves_like 'an_isolated_resource'` が定義されているが、対応する shared_examples が存在しない。item_groups_spec の show で個別にテナント分離テストがあるのみ。
- **改善案**:
  `spec/support/shared_examples/isolated_resource.rb` を作成し、全リソース系 Request Spec で利用。
  確かにこれはあったほうがいいかも
- **対応内容**:

### 34. UseCase Spec で認可エラーテストが一部欠落

- **重要度**: 🟡 推奨
- **箇所**:
  - `spec/use_cases/v1/dashboards/summary_use_case_spec.rb` — 1ケースのみ
  - `spec/use_cases/v1/item_groups/show_use_case_spec.rb` — 認可エラーなし
  - `spec/use_cases/v1/work_contracts/show_use_case_spec.rb` — 認可エラーなし
- **指摘内容**:
  権限不足での `Pundit::NotAuthorizedError` テストが欠落。
- **改善案**:
  各 Spec に権限不足ケースを追加。
- **対応内容**:

### 35. UseCase Spec でトランザクションロールバックテストが一部欠落

- **重要度**: 🟡 推奨
- **箇所**: register / members update / projects update / work_contracts update の Spec
- **指摘内容**:
  ItemGroups の Create/Update にはロールバックテストがあるが、他の write 系 UseCase にはない。
- **改善案**:
  途中で例外発生時にロールバックされることを検証するテストを追加。
- **対応内容**:

### 36. ItemFinder Spec でフィルタの未検証

- **重要度**: 🟡 推奨
- **箇所**: `backend/spec/finders/v1/item_finder_spec.rb`
- **指摘内容**:
  `payment_method_id` / `outflow_label_id` / `effective_date_before` フィルタのテストケースが存在しない。`category_id` はテスト済みだが不均一。
- **改善案**:
  各フィルタの context を追加。
- **対応内容**:

### 37. Request Spec で認証なし 401 テストが欠落

- **重要度**: 🟡 推奨
- **箇所**: `spec/requests/api/v1/members_spec.rb`, `spec/requests/api/v1/user_settings_spec.rb`
- **指摘内容**:
  全アクション（GET, POST, PATCH）で認証なし → 401 のテストがない。
- **改善案**:
  認証テスト追加。
- **対応内容**:

### 38. Request Spec でテナント分離テストが大半のリソースで欠落

- **重要度**: 🟡 推奨
- **箇所**: members, work_contracts, projects, dashboards の Request Spec
- **指摘内容**:
  item_groups の GET show のみ個別テスト済み。PATCH/DELETE 系にも別テナントのリソース操作不可テストがない。
- **改善案**:
  #33 の shared_examples 導入後に全リソースに適用。
- **対応内容**:

### 39. ItemGroupPolicy Spec で nil membership テストが欠落

- **重要度**: 🟡 推奨
- **箇所**: `backend/spec/policies/item_group_policy_spec.rb`
- **指摘内容**:
  他の Policy Spec（Dashboard, Item, Member, Project, WorkContract）では nil membership テストがあるが、ItemGroupPolicy のみ欠落。
- **改善案**:
  `context "membership が nil の場合"` を追加。
- **対応内容**:

### 40. Item モデルのバリデーションテスト欠落

- **重要度**: 🟡 推奨
- **箇所**: `backend/spec/models/item_spec.rb:46-133`
- **指摘内容**:
  `value > 0`（整数）、`name` の presence、`effective_date` / `item_date` の presence 等のバリデーションテストがない。
- **改善案**:
  `value > 0` の境界値テスト（0, -1, nil）を優先追加。
- **対応内容**:

### 41. item_groups index / bulk の Request Spec が存在しない

- **重要度**: 🟡 推奨
- **箇所**: routes で定義済みだが対応 Spec なし
- **指摘内容**:
  `GET /api/v1/item_groups`（index）と `POST /api/v1/item_groups/bulk` のルートが定義されているが、Request Spec がない。
- **改善案**:
  両エンドポイントの Request Spec を追加。
- **対応内容**:

### 42. application.rb で time_zone 未設定

- **重要度**: 🟡 推奨
- **箇所**: `backend/config/application.rb:24`
- **指摘内容**:
  日本のProject Resource Managementアプリで `effective_date` が日付ベースの集計基準日。UTC のままだと日本時間の日付境界で集計がずれる。
- **改善案**:
  `config.time_zone = "Tokyo"`
- **対応内容**:

### 43. UUID ジェネレータ設定がない

- **重要度**: 🟡 推奨
- **箇所**: `backend/config/application.rb`
- **指摘内容**:
  新規マイグレーション生成時に integer PK が生成される可能性。
- **改善案**:
  ```ruby
  config.generators do |g|
    g.orm :active_record, primary_key_type: :uuid
  end
  ```
- **対応内容**:

### 44. FirebaseAuthenticator のキャッシュがスレッドセーフでない

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/services/shared/firebase_authenticator.rb:38-50`
- **指摘内容**:
  `@cached_keys` / `@cache_expires_at` がクラスインスタンス変数で、マルチスレッド環境でレースコンディションが発生しうる。
- **改善案**:
  `Mutex` で排他制御するか、`Concurrent::Map` を使用。
- **対応内容**:

### 45. テスト規約のメタデータ名と実装が不一致

- **重要度**: 🟡 推奨
- **箇所**: `backend/spec/support/shared_contexts/project_context.rb:17`
- **指摘内容**:
  テスト規約では `workspace: true` だが、実装は `authenticated_project: true`。
- **改善案**:
  どちらかに統一。
- **対応内容**:

### 46. Item Factory のテナント不整合リスク

- **重要度**: 🟡 推奨
- **箇所**: `backend/spec/factories/items.rb:46-48`
- **指摘内容**:
  単体で `create(:item)` を呼ぶと、project / item_group / category がそれぞれ別の project に紐付くレコードが作られうる。
- **改善案**:
  ```ruby
  factory :item do
    association :project
    item_group { association :item_group, project: project }
    category { association :category, project: project }
  end
  ```
- **対応内容**:

### 47. render_error の type URI がプレースホルダー

- **重要度**: 🔵 任意
- **箇所**: `backend/app/controllers/application_controller.rb:62`
- **指摘内容**:
  `type` が `"https://example.com/errors/..."` のまま。
- **改善案**:
  本番前に適切なエラー URI に変更。
  →　あとURL系はちゃんとURI通して生URLは触りたくないですね
- **議論**:
  オーナーコメント: 生 URL を文字列結合で構築するのではなく、`URI` クラスやヘルパーメソッド経由で構築すべき。RFC 7807 の `type` フィールドは URI であり、文字列結合だとエスケープ漏れや不正な URI が生成されるリスクがある。#4 の ErrorHandling Concern 整備（error_handling_infra.md）と合わせて、エラー URI を定数管理するか、ヘルパーメソッドで生成する形にする。
- **対応内容**:

### 48. health_check の version がハードコード

- **重要度**: 🔵 任意
- **箇所**: `backend/app/controllers/health_check_controller.rb:6`
- **指摘内容**:
  `version: "1.0.0"` がハードコード。
- **改善案**:
  環境変数またはファイルから取得。
- **対応内容**:

### 49. FirebaseAuthenticator のキャッシュ有効期間が固定

- **重要度**: 🟡 推奨（レビュー議論で引き上げ）
- **箇所**: `backend/app/services/shared/firebase_authenticator.rb:19`
- **指摘内容**:
  `6.hours.from_now` がハードコード。Firebase の `Cache-Control: max-age` に従うべき。
- **改善案**:
  レスポンスヘッダーの max-age を解析してキャッシュ期間を決定。
  →　これは確かにハードコードはまずい
- **議論**:
  オーナーコメント: 'ハードコードはまずい'→ 重要度を 🔵→🟡 に引き上げ。Firebase の公開鍵ローテーション頻度に合わせない固定値は、鍵更新後に最大6時間トークン検証が失敗する可能性がある。#44 のスレッドセーフ対応と合わせて FirebaseAuthenticator のキャッシュ周りを改修する。
- **対応内容**:

### 50. spec_helper.rb の config.order = :random が無効

- **重要度**: 🔵 任意
- **箇所**: `backend/spec/spec_helper.rb:49-92`
- **指摘内容**:
  テスト間の順序依存を検出するために有効化が推奨。
- **改善案**:
  ```ruby
  config.filter_run_when_matching :focus
  config.order = :random
  Kernel.srand config.seed
  ```
- **対応内容**:

### 51. bcrypt gem の使用箇所が不明

- **重要度**: 🔵 任意
- **箇所**: `backend/Gemfile:24`
- **指摘内容**:
  Firebase Auth 構成で `has_secure_password` を使う場面がない可能性。
- **改善案**:
  使用箇所を確認し、不要なら除去。
- **対応内容**:

---

## 良い点

### アーキテクチャ
- **Controller の薄さが一貫**: 全 Controller が UseCase に処理を委譲し、ビジネスロジック・`save!`・`authorize` が Controller に漏れていない
- **Base UseCase の call → execute パターン**: `PrivateBaseUseCase` が `@_pundit_policy_authorized` を自動検証し、認可漏れを構造的に防止
- **persist 命名の統一**: 全 Repository で `persist` が使われ、Model#save との混同がない
- **ApplicationPolicy のデフォルト deny**: 全アクションが `false` でホワイトリスト方式。認可漏れリスクが低い

### データ設計
- **UUID 主キー**が全テーブルで一貫。IDOR 対策が適切
- **外部キー制約**が全参照カラムに付与。ON DELETE 戦略（cascade / restrict / nullify）がドメインに応じて使い分けられている
- **acts_as_tenant の適用が一貫**: project_id を持つ全テナントスコープ対象モデルに漏れなく適用

### テスト基盤
- **Skooma による OpenAPI スキーマ検証**が正常系で広く使われている
- **Bullet の N+1 検知**がテスト環境で `raise: true` に設定
- **`authenticated_project` shared_context** が認証 + テナントセットアップを一元化
- **Baseline + Delta パターン**が Request Spec で一貫適用

### コード品質
- **ApiEnums の一元管理**: enums.json から動的に定数生成。API Contract との整合性が保証
- **Value Object の不変性**: 全 Value Object で `freeze` が呼ばれている
- **ActivityLoggable の分離**: Value Object (ActivityItem) を介したログ記録で責務分離が良好
- **Repository にビジネスロジックが混入していない**: 全 Repository が純粋な永続化操作のみ

---

## 前回レビュー（20260409）からの改善確認

前回の 🔴 必須指摘（16件）は全て対応済み:
- UseCase のレイヤー責務漏れ（save!/find_by） → Repo 経由に修正済み
- ActivityLoggable Concern への共通化 → 実装済み
- Policy Spec の欠落（4件） → 作成済み
- DashboardSummaryQuery の命名 → 修正済み
- Repository Spec の欠落（4件） → 作成済み

今回の指摘は前回とは異なるレイヤー・観点の新規指摘が中心。前回対応済みのActivity Itemへの退行は確認されなかった。

---

## 悲観ロック・排他制御の調査（追加指摘）

### 調査背景

同一 Project を複数ユーザーが共有可能な設計であり、同時操作による競合（Lost Update、TOCTOU）のリスクを調査した。現状、`lock!` / `with_lock` / `FOR UPDATE` / `lock_version` はコードベース全体で一切使用されていない。

### 指摘一覧（悲観ロック・排他制御）

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 52 | 🔴 | ItemGroups::UpdateUseCase で Lost Update | 悲観ロック（find を tx 内に移動 + FOR UPDATE） |
| [ ] | 53 | 🔴 | ItemGroups::DestroyUseCase で削除・更新の競合 | 悲観ロック（find を tx 内に移動 + FOR UPDATE） |
| [ ] | 54 | 🟡 | Auth::RegisterUseCase で RecordNotUnique が 500 | rescue RecordNotUnique → 既存ユーザーを返す |
| [ ] | 55 | 🟡 | WorkContracts::CreateUseCase で RecordNotUnique が 500 | rescue RecordNotUnique → 409 Conflict を返す |
| [ ] | 56 | 🟡 | Members::UpdateUseCase で Lost Update | 楽観ロック（lock_version）を検討 |
| [ ] | 57 | 🟡 | WorkContracts::UpdateUseCase で Lost Update | 楽観ロック（lock_version）を検討 |
| [ ] | 58 | 🔵 | Projects::UpdateUseCase で Lost Update | 楽観ロック。頻度極めて低く優先度低 |

---

### 52. ItemGroups::UpdateUseCase で Lost Update

- **重要度**: 🔴 必須
- **箇所**: `backend/app/use_cases/v1/item_groups/update_use_case.rb:16-29`
- **競合シナリオ**:
  ユーザー A と B が同じ ItemGroup を同時に更新:
  1. A が `repo.find(@group_id)` で取得（items: [X, Y]）
  2. B が `repo.find(@group_id)` で同じデータを取得
  3. A: `clear_items` → 全削除 → 新 items [X', Z] を挿入 → commit
  4. B: `clear_items` → **A が作った items [X', Z] を削除** → 新 items [X'', W] を挿入 → commit
  結果: A の変更が完全に消失（Lost Update）。さらに find がトランザクション外（16行目）にあり、find と tx 開始の間にデータが変わる TOCTOU リスクもある。
- **リスク度**: **高** — ItemGroup の更新はResource Management簿のコア操作で発生頻度が高い
- **改善案**:
  find をトランザクション内に移動し、`FOR UPDATE` でロック取得する。
  ```ruby
  # ItemGroupRepository に追加
  def find_with_lock(id)
    project.item_groups.lock.find(id)
  end

  # UpdateUseCase の execute メソッド
  def execute
    repo = ItemGroupRepository.new(project: project)

    ApplicationRecord.transaction do
      group = repo.find_with_lock(@group_id)  # tx 内で FOR UPDATE
      authorize group, :update?

      group.name = @form.name
      repo.clear_items(group)
      repo.persist(group)
      repo.add_items(build_items(group))
      record_activity_log(...)
      repo.find_with_items(group.id)
    end
  end
  ```
- **対応内容**:

### 53. ItemGroups::DestroyUseCase で削除・更新の競合

- **重要度**: 🔴 必須
- **箇所**: `backend/app/use_cases/v1/item_groups/destroy_use_case.rb:14-26`
- **競合シナリオ**:
  A が削除を開始した後、B が同じ ItemGroup の更新を開始。A の削除完了後に B の `clear_items` → `persist` が失敗（RecordNotFound or 整合性エラー）。find（15行目）がトランザクション外にある点も #52 と同様の問題。
- **リスク度**: **中** — 削除と更新の同時発生は頻度は低いが、エラー時のユーザー体験が悪い
- **改善案**:
  #52 と同様、find をトランザクション内に移動し FOR UPDATE を付与。
  ```ruby
  def execute
    repo = ItemGroupRepository.new(project: project)

    ApplicationRecord.transaction do
      group = repo.find_with_lock(@group_id)
      authorize group, :destroy?
      record_activity_log(...)
      repo.destroy(group)
    end
  end
  ```
- **対応内容**:

### 54. Auth::RegisterUseCase で RecordNotUnique が 500

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/use_cases/v1/auth/register_use_case.rb:15-24`
- **競合シナリオ**:
  同一ユーザーが複数端末から同時に初回アクセス:
  1. リクエスト A / B: `repo.lookup(@firebase_uid)` → 両方 `nil`
  2. A: `persist(user)` → 成功
  3. B: `persist(user)` → `ActiveRecord::RecordNotUnique`（DB UNIQUE 制約）→ **500 エラー**

  DB の UNIQUE 制約で二重登録自体は防がれているが、例外ハンドリングがないため 500 がユーザーに返る。
- **改善案**:
  ```ruby
  rescue ActiveRecord::RecordNotUnique
    # 競合で INSERT 失敗 → 再度 lookup して既存ユーザーを返す
    existing = repo.lookup(@firebase_uid)
    V1::AuthResult.new(status: "exist", user: existing)
  end
  ```
- **対応内容**:

### 55. WorkContracts::CreateUseCase で RecordNotUnique が 500

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/use_cases/v1/work_contracts/create_use_case.rb:20-28`
- **競合シナリオ**:
  同じ Member に対して 2 人が同時に WorkContract を作成 → DB の `index_work_contracts_on_member_id` UNIQUE 制約違反 → 500 エラー。
- **改善案**:
  ```ruby
  rescue ActiveRecord::RecordNotUnique
    raise Shared::Errors::ConflictError, "この勤務条件は既に登録されています"
  end
  ```
  または ApplicationController レベルで `rescue_from ActiveRecord::RecordNotUnique` を共通定義。
- **対応内容**:

### 56. Members::UpdateUseCase で Lost Update

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/use_cases/v1/members/update_use_case.rb:20-22`
- **競合シナリオ**:
  A と B が同じ Member を同時更新。A: `name="花子"` → commit。B: `role="editor"` → commit。結果: A の `name="花子"` が B の更新で上書きされ元に戻る。
- **リスク度**: **低〜中** — メンバー情報の同時更新頻度は低い
- **改善案**:
  楽観ロック（`lock_version` カラム追加）が最適。`members` テーブルに `lock_version` を追加すれば Rails が自動的に `StaleObjectError` を raise する。API レスポンスに `lock_version` を含め、更新リクエストで送り返す設計が必要。
- **対応内容**:

### 57. WorkContracts::UpdateUseCase で Lost Update

- **重要度**: 🟡 推奨
- **箇所**: `backend/app/use_cases/v1/work_contracts/update_use_case.rb:20-22`
- **競合シナリオ**: #56 と同構造。`find_for_member!` → `assign_attributes` → `persist` の間に後勝ちで片方の変更が消える。
- **改善案**: #56 と同様、`work_contracts` テーブルに `lock_version` を追加。
- **対応内容**:

### 58. Projects::UpdateUseCase で Lost Update

- **重要度**: 🔵 任意
- **箇所**: `backend/app/use_cases/v1/projects/update_use_case.rb:19`
- **競合シナリオ**: Project System Nameの同時更新で後勝ち。
- **リスク度**: **低** — Project System Nameの更新頻度は極めて低く、後勝ちの実害も軽微。
- **改善案**: 楽観ロック。優先度は低い。
- **対応内容**:

### 悲観ロック調査 — 対策不要と判断した箇所

| 箇所 | 理由 |
|------|------|
| UserSettings::UpdateUseCase | ユーザー単位の操作で同時更新の実害なし |
| DashboardSummaryQuery | 参照系のみ。Resource Management簿の'Status Projection'は厳密な一貫性不要 |
| Members::CreateUseCase | 純粋な INSERT で競合リスクなし |
| ItemGroups::CreateUseCase | 純粋な INSERT で競合リスクなし |

### 悲観ロック調査 — 補足事項

- **`lock_version` カラムが全テーブルに不在**: 楽観ロックを導入する場合、マイグレーションと API Contract（Zod スキーマ）の両方を更新する必要がある
- **`RecordNotUnique` の共通ハンドリング**: #54 と #55 で個別に対応するか、ApplicationController レベルで `rescue_from` を共通定義するかは #4（ErrorHandling Concern）の設計方針に依存
- **find がトランザクション外**: UpdateUseCase / DestroyUseCase の両方で、`repo.find` がトランザクション開始前に実行されている。悲観ロック導入時に自然と修正される

---

## 対応優先度の提案（改訂）

| 優先度 | 対応内容 | 指摘# |
|--------|---------|-------|
| P0（セキュリティ） | CORS / rack-attack / require_tenant | 1, 2, 3 |
| P1（データ整合性・排他制御） | Project-ActivityLog FK / dependent / ItemGroup 悲観ロック | 5, 6, 52, 53 |
| P2（認可・入力検証） | UserSettings UseCase の基底クラス修正 / effective_date_before / SSoT | 14, 18, 19 |
| P3（アーキテクチャ） | Repo build メソッド / エラー形式統一（error_handling_infra.md と連携） | 4, 11, 12, 21 |
| P4（例外ハンドリング） | RecordNotUnique の rescue / 楽観ロック検討 | 54, 55, 56, 57 |
| P5（テスト基盤） | shared_examples 整備 → Spec 拡充 | 30, 31, 32, 33 |
| P6（推奨改善） | 残りの 🟡 推奨指摘 | 7-10, 13, 15-16, 20, 22-27, 28, 29, 34-46, 58 |

---

## レビュー議論で変更した重要度

| # | 指摘 | 変更前 | 変更後 | 理由 |
|---|------|--------|--------|------|
| 14 | UserSettings UseCase の基底クラス | 🟡 推奨 | 🔴 必須 | 認可が構造的に外れている。オーナー判断 |
| 28 | Serializer Spec | 🔴 必須 | 🟡 推奨 | Request Spec + Skooma で基本カバー済 |
| 29 | Model Spec | 🔴 必須 | 🟡 推奨 | ドメインロジックのある Public メソッドのみテスト対象に絞り込み |
| 49 | Firebase キャッシュ有効期間 | 🔵 任意 | 🟡 推奨 | 鍵更新後のトークン検証失敗リスク。オーナー判断 |

---

最終更新日: 2026-04-10
