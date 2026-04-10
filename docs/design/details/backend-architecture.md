# バックエンドアーキテクチャ設計方針

本ドキュメントは、[Product Name] バックエンドのアーキテクチャ設計方針を定めたリファレンスです。
実装・レビュー・AI への実装依頼時の判断基準として使用してください。

updated_at: 2026-04-08

---

## 設計方針

**'DDDの良いとこ取り'路線。** フル戦術的 DDD は採用しない。Rails + Active Record の強みを活かしながら、責務を層で分離する。

- 戦略的 DDD（ユビキタス言語・コンテキスト境界）は継続
- 戦術的 DDD（Aggregate / Repository / Domain Event）のフルセットは採用しない
- UseCase / Repo / Finder / Query / Value Object など DDD の旨味は取り入れる

---

## 層構成

```text
Form         → 入力バリデーション・パラメータ整形
UseCase      → オーケストレーション・認可（Pundit）・トランザクション境界
Repo         → 単一 Aggregate の find / save（write 寄り）
Finder       → AR Relation を返す絞り込み・一覧（app/finders/）
Query        → 集計値・Value Object を返す（app/queries/）
Model        → ドメインロジック（effective_date 計算等）
Value Object → 不変値（Money、DateRange、Outlook 等）
```

### 各層の責務と配置

| 層 | 配置 | v1/ | 戻り値 | やらないこと |
| --- | --- | :---: | --- | --- |
| Form | `app/forms/v1/` | ✅ | - | DB 操作・ビジネスロジック |
| UseCase | `app/use_cases/v1/` | ✅ | Model / Value Object | SQL直書き・ドメイン計算 |
| Serializer | `app/serializers/v1/` | ✅ | JSON | ビジネスロジック・DB クエリ |
| Value Object | `app/values/v1/` | ✅ | 不変値 | 状態変更・DB操作 |
| Repo | `app/repositories/` | ❌ | Model インスタンス（1件） | 集計・複雑なクエリ |
| Finder | `app/finders/` | ❌ | AR Relation（複数件） | 集計・状態変更 |
| Query | `app/queries/` | ❌ | Value Object | レコードの状態変更 |
| Model | `app/models/` | ❌ | - | 認可・外部サービス呼び出し |

**v1/ の基準:** API のリクエスト/レスポンス構造に依存する層は v1/。Model の永続化・集計ロジックなど API バージョンに非依存の層は namespace なし。

### 全体フロー

```text
■ write 系
Controller → UseCase（authorize + transaction + Repo）→ Serializer

■ read 系
Controller → UseCase（authorize + Finder/Query）→ Serializer
```

Controller は交通整理に徹する。認可・ビジネスロジックを持たない。

---

## UseCase

### 基本方針

- **1ユースケース = 1クラス**。Controller のアクションと概ね 1:1
- 全操作（read / write）の入口として UseCase を通す
- 認可は UseCase 内で Pundit Policy を呼ぶ（Controller からは認可を外す）

### BaseUseCase

基底クラスは 1 つのみ。Pundit 統合と初期化だけを担う。Write/Read の基底分離はしない。

```ruby
# app/use_cases/base_use_case.rb
class BaseUseCase
  include Pundit::Authorization

  def initialize(member, project)
    @member = member
    @project = project
  end

  def pundit_user
    @member  # Project Dashboard単位のメンバーシップで認可
  end
end
```

### 実装例

トランザクションは write 系 UseCase が自分で明示的に書く。read 系はトランザクション不要。

```ruby
# write 系: 継承先でトランザクションを明示
class V1::ItemGroups::UpsertUseCase < BaseUseCase
  def call(form)
    authorize ItemGroup, :create?
    ApplicationRecord.transaction do
      group = repo.build(form)
      repo.save(group)
      group
    end
  end
end

# read 系: トランザクション不要
class V1::Dashboards::SummaryUseCase < BaseUseCase
  def call
    authorize @project, :show?
    DashboardSummaryQuery.new(@project).call
  end
end
```

---

## Aggregate 境界

- **ItemGroup を Aggregate Root** とし、Repo は `ItemGroupRepository` の 1 つ
- Item は必ず ItemGroup にひも付く（`item_group_id` は NOT NULL）
- 更新はグループ単位で行う
- Item 単体の独立操作が必要になった時点で `ItemRepository` を分離する

```ruby
# app/repositories/item_group_repository.rb
class ItemGroupRepository
  def find_with_items(id)
    project.item_groups.includes(:items).find(id)
  end

  def save(group)        # group.items も一括保存
    group.save!
  end

  def destroy(group)     # cascade で items も消える
    group.destroy!
  end
end
```

---

## Finder vs Query の分離

AI 実装時の混在を防ぐため、**ディレクトリで明確に分離する**。

| | 配置 | 戻り値 | 用途例 |
| --- | --- | --- | --- |
| **Finder** | `app/finders/` | AR Relation | Item一覧の絞り込み、月別フィルタ |
| **Query** | `app/queries/` | Value Object | Status Projection計算、ダッシュボード集計 |

### 判定基準

```text
Q: AR Relation をそのまま返すか？
├─ YES → Finder（app/finders/）
└─ NO（集計値・計算結果）→ Query（app/queries/）
```

### Query → Value Object パターン

Query の戻り値は Value Object で表現する。Hash を返すとマジックキーが散乱するため、型で保証する。

```text
Query                         → Value Object
─────────────────────────────────────────────
OutlookQuery                  → Outlook（月末予想Current Status Balance。inflow/outflow/balance）
DashboardSummaryQuery         → MonthlyFlow, AnnualFlow 等
CategoryOutflowQuery          → CategoryOutflowSummary
```

---

## Model（ドメインロジック）

Model にはドメインロジックを実装する。ドメインロジックの判定基準は [domain-vs-business-logic.md](domain-vs-business-logic.md) を参照。

### effective_date の計算

`effective_date` は `PaymentMethod` の設定（Settlement Date・Due Date・支払月オフセット）から導出される値。**BE の Model が計算責務を持つ。**

- FE の計算ロジックはプレビュー表示専用
- FE から `effective_date` を受け取っても BE が無視して再計算する

```ruby
# Item モデル
before_validation :set_effective_date, if: :payment_method_changed?

def set_effective_date
  self.effective_date = payment_method.calculate_effective_date(item_date)
end
```

---

## 層ごとの README 設置ルール

各層フォルダに `README.md` を設置する。**層の実装タイミングで同時に作成すること。**

README に記載する内容：

1. **責務** — このフォルダに置くクラスが担うこと
2. **実装例** — 代表的なクラスのコード例
3. **やらないこと・なぜやらないのか** — アンチパターンと理由

> `.claude/rules/` は AI への命令、`README.md` はコードの説明書として役割を分ける。

---

## 関連ドキュメント

- ドメイン vs ビジネスロジック判定ガイド: [domain-vs-business-logic.md](domain-vs-business-logic.md)
- 壁打ち議事録: [20260408_壁打ち_アーキテクチャ設計方針.md](../../discussions/20260408_壁打ち_アーキテクチャ設計方針.md)
