# Item一覧（Item List）実装計画

## Context

Item一覧画面を BE + FE で実装する。画面設計は `docs/design/screens/[FEATURE-ID]/item-list.md` に定義済み。
API コントラクト（`GET /api/v1/items`）は `packages/api-contract/` に定義済み、Orval 生成フックも利用可能。

### なぜ Item 単位か（ItemGroup ではなく）

- 月別フィルタの基準は `effective_date`（Effective Date）。Installment Allocationの ItemGroup は複数月にまたがるため、グループ単位で表示すると別月の支払いも含んだ合計額になる
- 画面設計でも各行は 1 つの Item（effective_date, value, status）を表示
- API コントラクトも `GET /api/v1/items` → `ItemListResponseSchema` として設計済み

## 設計判断

| 論点 | 判断 | 理由 |
|------|------|------|
| ページネーション | **pagy gem** | AR Relation に直接適用可能。kaminari より軽量。PaginationMetaSchema と直接マッピング可能 |
| Policy | **ItemPolicy を新設** | Item は ItemGroup とは別リソース。`authorize Item, :index?` を UseCase で呼ぶ |
| Serializer | **ItemSummarySerializer を新設** | ItemInGroupSerializer は余分なフィールド（memo, estimated_value 等）を含む。API コントラクトと完全一致させる |
| Value Object | **不要** | 集計結果ではなく AR レコード + ページネーションメタのみ。YAGNI |
| Finder | **ItemFinder を新設** | 初の Finder。AR Relation を返し、フィルタ + eager load + ソートを担当 |

## BE 実装

### アーキテクチャフロー

```
Controller → UseCase(authorize + Finder + pagy) → Serializer
```

### 作成ファイル一覧

| # | ファイル | 責務 |
|---|---------|------|
| 1 | `config/initializers/pagy.rb` | pagy デフォルト設定（limit: 20, overflow: :last_page） |
| 2 | `app/policies/item_policy.rb` | `index? = viewer_or_above?` |
| 3 | `app/forms/v1/item_search_form.rb` | 検索パラメータの形式検証・正規化 |
| 4 | `app/finders/item_finder.rb` | フィルタ + eager load + ソート。AR Relation を返す |
| 5 | `app/serializers/v1/item_summary_serializer.rb` | ItemSummarySchema に一致するレスポンス整形 |
| 6 | `app/use_cases/v1/items/index_use_case.rb` | authorize → Form → Finder → pagy |
| 7 | `app/controllers/api/v1/items_controller.rb` | ルーティングのみ。Form 生成 + UseCase 呼出 + JSON 組立 |

### 変更ファイル

| ファイル | 変更内容 |
|---------|---------|
| `Gemfile` | `gem "pagy", "~> 9.0"` 追加 |
| `config/routes/v1.rb` | `resources :items, only: [:index]` 追加 |

### 主要コンポーネント詳細

#### ItemSearchForm

```ruby
module V1
  class ItemSearchForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    SORT_OPTIONS = %w[effective_date_desc effective_date_asc value_desc value_asc].freeze

    PERMITTED_ATTRIBUTES = %i[
      month category_id payment_method_id outflow_label_id
      item_type status effective_date_before sort page per_page
    ].freeze

    attribute :month, :string
    attribute :category_id, :string
    attribute :payment_method_id, :string
    attribute :outflow_label_id, :string
    attribute :item_type, :string
    attribute :status, :string
    attribute :effective_date_before, :string
    attribute :sort, :string
    attribute :page, :integer, default: 1
    attribute :per_page, :integer, default: 20

    validates :month, format: { with: /\A\d{4}-\d{2}\z/ }, allow_blank: true
    validates :item_type, inclusion: { in: ApiEnums::ENTRY_TYPE }, allow_blank: true
    validates :status, inclusion: { in: ApiEnums::ENTRY_STATUS }, allow_blank: true
    validates :sort, inclusion: { in: SORT_OPTIONS }, allow_blank: true
    validates :page, numericality: { greater_than: 0, only_integer: true }
    validates :per_page, numericality: { greater_than: 0, less_than_or_equal_to: 100, only_integer: true }

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(*PERMITTED_ATTRIBUTES)
                  else
                    params
                  end
      super(permitted)
    end

    # Finder に渡すパラメータハッシュ（blank を除外して返す）
    def to_finder_params
      attributes.symbolize_keys
                .except(:page, :per_page)
                .compact_blank
    end
  end
end
```

- 既存 Form パターン（`ItemGroupForm`）に準拠
- `PERMITTED_ATTRIBUTES` で Controller の `params.permit` を Form に移管
- `to_finder_params` で Finder に渡す形式に変換（nil を除外）
- page / per_page は UseCase が Form から直接取得

#### Controller

```ruby
module Api
  module V1
    class ItemsController < ApplicationController
      def index
        form = ::V1::ItemSearchForm.new(params)
        return unless validate_form!(form)

        result = ::V1::Items::IndexUseCase.new(
          member: pundit_user,
          project: project,
          form: form
        ).call

        render json: {
          items: ::V1::ItemSummarySerializer.new(result[:items]).serialize,
          meta: pagination_meta(result[:pagy])
        }
      end

      private

      def pagination_meta(pagy)
        {
          current_page: pagy.page,
          per_page: pagy.limit,
          total_count: pagy.count,
          total_pages: pagy.pages
        }
      end
    end
  end
end
```

- Controller は Form 生成 + バリデーション + UseCase 呼出 + レスポンス組立のみ
- `validate_form!` は既存の `FormValidatable` concern（422 を自動返却）
- `params.permit` は Form 内で行うため Controller では不要

#### ItemFinder

```ruby
class ItemFinder
  INCLUDES = [:category, :payment_method, :outflow_label, :member].freeze

  def initialize(project:)
    @project = project
  end

  def call(params = {})
    @params = params
    scope = @project.items.includes(INCLUDES)
    scope = apply_month(scope)
    scope = apply_category(scope)
    scope = apply_payment_method(scope)
    scope = apply_outflow_label(scope)
    scope = apply_item_type(scope)
    scope = apply_status(scope)
    scope = apply_effective_date_before(scope)
    apply_sort(scope)
  end

  private

  SORT_OPTIONS = {
    "effective_date_desc" => { effective_date: :desc, created_at: :desc },
    "effective_date_asc"  => { effective_date: :asc,  created_at: :asc },
    "value_desc"         => { value: :desc, effective_date: :desc },
    "value_asc"          => { value: :asc,  effective_date: :desc },
  }.freeze

  DEFAULT_SORT = "effective_date_desc"

  attr_reader :params

  def apply_month(scope)
    date = params[:month].present? ? Date.parse("#{params[:month]}-01") : Date.current
    scope.for_period(date.beginning_of_month..date.end_of_month)
  end

  def apply_category(scope)
    return scope unless params[:category_id].present?
    scope.where(category_id: params[:category_id])
  end

  def apply_payment_method(scope)
    return scope unless params[:payment_method_id].present?
    scope.where(payment_method_id: params[:payment_method_id])
  end

  def apply_outflow_label(scope)
    return scope unless params[:outflow_label_id].present?
    scope.where(outflow_label_id: params[:outflow_label_id])
  end

  def apply_item_type(scope)
    return scope unless params[:item_type].present?
    scope.where(item_type: params[:item_type])
  end

  def apply_status(scope)
    return scope unless params[:status].present?
    scope.where(status: params[:status])
  end

  def apply_effective_date_before(scope)
    return scope unless params[:effective_date_before].present?
    scope.where(effective_date: ..Date.parse(params[:effective_date_before]))
  end

  def apply_sort(scope)
    order = SORT_OPTIONS[params[:sort]] || SORT_OPTIONS[DEFAULT_SORT]
    scope.order(order)
  end
end
```

- キャンセル済みItemも返す（画面で打ち消し線表示するため）
- デフォルト月は当月
- `effective_date DESC, created_at DESC` で安定ソート

#### IndexUseCase

```ruby
module V1
  module Items
    class IndexUseCase < PrivateBaseUseCase
      def initialize(member:, project:, form:)
        super(member:, project:)
        @form = form
      end

      private

      def execute
        authorize Item, :index?
        relation = ItemFinder.new(project:).call(@form.to_finder_params)
        pagy_obj = Pagy.new(count: relation.count(:all), page: @form.page, limit: @form.per_page)
        items = relation.offset(pagy_obj.offset).limit(pagy_obj.limit)
        { pagy: pagy_obj, items: items }
      end
    end
  end
end
```

- `Pagy::Backend` は Controller 向けモジュールのため、UseCase では `Pagy.new` を直接使用
- page / per_page は Form から取得（Form で型変換・バリデーション済み）
- `@form.to_finder_params` で Finder に渡すフィルタ条件を取得

## FE 実装

### ディレクトリ構成

```
web/src/
├── app/items/page.tsx              # Server Component（searchParams → Client Component）
└── features/item-list/
    ├── components/
    │   ├── ItemListContent.tsx       # メインクライアントコンポーネント
    │   ├── MonthNavigator.tsx         # [<] 2026年4月 [>]
    │   ├── FilterBar.tsx              # カテゴリ / Payment Method / Label / 種別
    │   ├── SortSelect.tsx             # 並び替えセレクト
    │   ├── ItemRow.tsx               # 1 行分（レスポンシブ: Mobile 2行 / PC テーブル行）
    │   ├── Pagination.tsx             # ← 前へ 1/3 次へ →
    │   └── ItemListEmptyState.tsx    # 空状態ガイド
    └── __tests__/
        └── ItemListContent.test.tsx
```

### データフロー

```
page.tsx (Server Component)
  └→ searchParams を props として ItemListContent に渡す
      └→ useGetApiV1Items(params) で API 呼出
          └→ MonthNavigator / FilterBar / ItemRow[] / Pagination を描画
```

### searchParams 管理

すべてのフィルタ・ページ状態は URL searchParams で管理（FE 規約: useState より URL を優先）。

| searchParam | 用途 |
|-------------|------|
| `month` | 表示月 (yyyy-MM) |
| `category_id` | カテゴリフィルタ |
| `payment_method_id` | Payment Methodフィルタ |
| `outflow_label_id` | Labelフィルタ |
| `item_type` | 種別フィルタ (inflow/outflow) |
| `status` | ステータスフィルタ |
| `sort` | 並び替え (effective_date_desc / effective_date_asc / value_desc / value_asc) |
| `page` | ページ番号 |
| `action=new` | 新規登録モーダル |
| `item=xxx` | 閲覧モーダル |
| `edit=xxx` | 編集モーダル |

### 表示ルール

- Inflow: Valueを青系で表示（`text-blue-400`）
- Outflow: Valueを赤系で表示（`text-red-400`）
- キャンセル済み: `line-through opacity-50`
- Item行タップ → `?item={item_group_id}` で ItemModal（閲覧モード）

### 変更ファイル

| ファイル | 変更内容 |
|---------|---------|
| `Sidebar.tsx` | Itemリンク `href: '#'` → `'/items'` |
| `BottomNav.tsx` | Itemリンク `href: '#'` → `'/items'` |

## テスト戦略

### BE テスト

| テスト | ファイル | 検証内容 |
|--------|---------|---------|
| Policy | `spec/policies/item_policy_spec.rb` | admin/editor/viewer → true, nil → false |
| Form | `spec/forms/v1/item_search_form_spec.rb` | month 形式、enum inclusion、page/per_page 正数、nil 正規化、to_finder_params |
| Finder | `spec/finders/item_finder_spec.rb` | 月フィルタ、各種フィルタ、ソート順、eager load、テナント分離 |
| UseCase | `spec/use_cases/v1/items/index_use_case_spec.rb` | 認可、pagy メタデータ、ページネーション |
| Request | `spec/requests/api/v1/items_spec.rb` | 200 + スキーマ準拠、フィルタ動作、ソート動作、ページネーション、422（不正パラメータ）、401/403 |

### FE テスト

| テスト | ファイル | 検証内容 |
|--------|---------|---------|
| Component | `__tests__/ItemListContent.test.tsx` | データあり表示、空状態、エラー状態、ローディング |

## 既知の課題・スコープ外

1. **FilterBar のマスタデータ API**: カテゴリ・Payment Method・Labelの一覧取得 API（`GET /api/v1/categories` 等）が未実装。FilterBar は初期段階では種別（inflow/outflow）フィルタのみ実装し、マスタデータ API は別チケットとする
2. **ItemModal の閉じるナビゲーション**: 現在の ItemModal は `router.replace('/')` でホームに戻る。`/items` から開いた場合は `/items` に戻る必要がある。ItemModal に `basePath` prop を追加するか `router.back()` に変更する

## 実装順序

```
Phase 1: BE コア
  1. pagy gem 追加 + bundle install
  2. pagy 初期設定
  3. ItemPolicy
  4. ItemSearchForm
  5. ItemFinder

Phase 2: BE 統合
  6. ItemSummarySerializer
  7. IndexUseCase
  8. ItemsController
  9. ルート追加

Phase 3: BE テスト
  10. Policy spec
  11. Form spec
  12. Finder spec
  13. UseCase spec
  14. Request spec

Phase 4: FE コア（MSW で並行可能）
  15. items/page.tsx
  16. ItemListContent
  17. MonthNavigator
  18. SortSelect
  19. ItemRow
  20. Pagination
  21. ItemListEmptyState
  22. FilterBar（種別のみ）

Phase 5: FE 統合
  20. Sidebar / BottomNav リンク更新
  21. FE テスト
```

## 検証手順

1. `make api-test spec=spec/requests/api/v1/items_spec.rb` でリクエストスペック通過
2. `make api-test` で全 BE テスト通過（既存テスト壊していないか）
3. `make dev` でローカル起動 → `/items` にアクセス
4. 月切り替え、種別フィルタ、ページネーションが動作することを確認
5. Item行タップ → ItemModal が開くことを確認
6. `make web-test` で全 FE テスト通過
