---
status: resolved
---

# 20260406_BE実装レビュー議論 ([FEATURE-ID])

本ドキュメントは、Item登録（Item Create）初期実装のバックエンドレビュー追加指摘に対する議論内容を記録するものです。
前回議論（20260405）で決定済みの事項は変更しません。

---

## 対象ドキュメント

- [レビューコメント](./20260405_items_create.md)（追加レビュー内容(議題未反映) セクション）
- [前回議論](./20260405_items_create_議論.md)
- [item_form.rb / item_group_form.rb](../../../../../backend/app/forms/)
- [item.rb](../../../../../backend/app/models/item.rb)
- [item_detail_serializer.rb](../../../../../backend/app/serializers/item_detail_serializer.rb)
- [create_service.rb](../../../../../backend/app/services/v1/item_groups/create_service.rb)
- [BE レイヤー判断フロー（backend-guidelines skill）]

---

## 決定事項サマリー

### 決定済み

| 反映 | # | 議題 | 決定内容 |
|:----:|---|------|----------|
| [x] | 1 | Forms のバージョニング（V1/V2 分離） | A案採用: MVP 時点で `app/forms/v1/` に移動。Controller → Form → Service を同一 namespace で統一。V2 用 Form は V2 実装時に新設。rules に明記する |
| [x] | 2 | Model バリデーションと Form バリデーションの責務分離 | A案採用: Model は DB 制約相当（presence + 型チェック）のみ残す。`inclusion`・`length` 等のドメインルールは Form に集約。直接モデル操作は禁止し、Rake タスク・管理画面も Form → Service 経由とする |
| [x] | 3 | Serializer 内のモデル操作（責務違反） | A案採用: `ItemGroup#total_value`・`ItemGroup#siblings_of(item)` を Model に追加し Serializer は呼ぶだけ。Controller の `includes: { item_group: :items }` で N+1 対処。Decorator/Presenter は導入しない |
| [x] | 4 | Serializers のバージョニング（V1/V2 分離） | A案採用: `app/serializers/v1/` に移動 ＋ 1クラス1ファイルに分割。Forms・Services・Serializers の namespace を v1/ で統一。議題 #3 の `sum`/`where` Model 切り出しと同時実施 |
| [x] | 5 | CreateService#call の肥大化 | A案＋B案採用: `call` を private メソッドにInstallment。`.presence` は Form 側で処理（入力値の正規化は Form の責務）。戻り値を `items.first` → `group`（ItemGroup）に変更 |
| [x] | 6 | CreateService → UpsertService への統合 | A案採用: UpsertService に統合。責務は'ItemGroup + Items の upsert'に限定。ActivityLog 等の副作用も含むが、将来複雑化した責務は別 Service に切り出してスリムに保つ方針。洗い替え（delete + insert）採用 |

---

## 議題一覧

### 1. Forms のバージョニング（V1/V2 分離）

- **背景**:
  - 前回議論 #2 で Service 層は `v1/` + `shared/` のバージョン別分離を決定済み
  - 一方 Forms は `backend/app/forms/` 直下にフラット配置されており、バージョン考慮がない
  - V1 と V2 で受け取るリクエスト構造が変わる可能性がある（例: V2 でフィールド追加・構造変更）
  - Form は Controller が受け取る params を Strong Parameters 化して検証する層であり、リクエスト構造に直接依存する

  ```
  現状:
  app/forms/
  ├── item_form.rb           ← バージョン考慮なし
  └── item_group_form.rb     ← バージョン考慮なし

  Service（前回決定済み）:
  app/services/
  ├── v1/item_groups/create_service.rb
  └── shared/...
  ```

- **検討事項**:
  - Service を V1/V2 分離したのと同じ理由（V2 の変更が V1 に影響しない）が Forms にも当てはまるか
  - Form は'リクエスト構造の写像'であり、API バージョンに最も強く結合する層
  - Service よりも Form のほうが V1/V2 差異が出やすいとも言える（リクエスト構造変更 = Form 変更）

- **候補案**:

  **A案: Service と同じディレクトリ方針で統一**
  ```
  app/forms/
  ├── v1/
  │   └── item_group_form.rb    ← V1::ItemGroupForm
  └── v2/                        ← 必要になった時に追加
      └── item_group_form.rb    ← V2::ItemGroupForm
  ```
  - Controller → Form → Service が全て同一バージョン名前空間で一貫する
  - MVP 時点では `v1/` のみ。YAGNI の原則に従い `v2/` は必要時に追加

  **B案: Forms はバージョニングしない**
  - Form は'入力のバリデーション'であり、バージョン間で共通の場合が多いと判断
  - V2 で構造が変わる場合のみ V2 用の Form を新設する（それまではフラット）

- **決定すべき事項**:
  1. Forms を V1/V2 で分離するか
  2. 分離する場合、MVP 時点で `v1/` に移動するか
  3. Controller → Form → Service のバージョン一致を規約とするか

- **影響範囲**:
  - `backend/app/forms/` ディレクトリ構成
  - 前回議論 #14 で決定した `ItemGroupForm` のリネームと合わせて対応

- **議論の流れ**:
  - **tech-critic**: YAGNI を根拠に B案（フラット維持）を推奨。Form はビジネスロジックを持たないため V2 で構造が変わらない限り再利用できる
  - **オーナー**: V2 で特定フィールドが任意になる・追加される場合に 1 ファイルへの分岐混入が発生し影響範囲が読めなくなる、という観点から A案を主張
  - **オーナー**: Service を V1 分離した理由（ビジネスロジックの独立）と同じ論理が Form にも適用できる

- **決定**: **A案採用** — MVP 時点で `app/forms/v1/` に移動。Controller → Form → Service を同一 namespace で統一。V2 用 Form は V2 実装時に新設。rules に明記する

---

### 2. Model バリデーションと Form バリデーションの責務分離

- **背景**:
  - `item.rb` のバリデーション:
    ```ruby
    validates :name, presence: true, length: { maximum: 100 }
    validates :value, presence: true, numericality: { greater_than: 0, only_integer: true }
    validates :item_date, presence: true
    validates :effective_date, presence: true
    validates :status, presence: true
    validates :item_type, presence: true
    ```
  - `item_form.rb` のバリデーション:
    ```ruby
    validates :item_type, presence: true, inclusion: { in: %w[inflow outflow] }
    validates :value, presence: true, numericality: { greater_than: 0, only_integer: true }
    validates :category_id, presence: true
    validates :item_date, presence: true
    validates :effective_date, presence: true
    validates :status, presence: true, inclusion: { in: %w[scheduled settled] }
    validates :memo, length: { maximum: 500 }, allow_blank: true
    ```
  - `value`・`item_date`・`effective_date`・`status`・`item_type` のバリデーションが **完全に重複** している
  - Form 層で既にバリデーション済みのデータが Service 経由で Model に渡されるため、Model でも同じバリデーションが走る

- **技術調査ポイント**:
  - Rails における Form Object パターンでの一般的な責務分担:
    - **Form**: API リクエストの入力検証（形式・必須・範囲）。ユーザー向けエラーメッセージを返す
    - **Model**: データの整合性保証（DB 制約の最終防衛線）。開発者向けのセーフティネット
  - 'バリデーションを Form のみにする'はアンチパターンか？
    - Model のバリデーションを外すと、Form を経由しないコード（rake task、rails console、seed）で不正データが入るリスクがある
    - ただし DB 制約（NOT NULL、CHECK 制約）が存在すれば、Model バリデーションがなくても DB レベルで防げる

- **候補案**:

  **A案: Model は'危険なもの'のみに絞る**
  - Model: DB 制約と同等のバリデーションのみ（presence + 型チェック）。ドメインルール（inclusion 等）は Form に集約
  - Form: 入力形式・範囲・ビジネスルールのバリデーション
  - 重複を減らしつつ、DB 整合性は Model で担保

  ```ruby
  # item.rb（A案: 最小限）
  validates :name, presence: true
  validates :value, presence: true, numericality: { greater_than: 0, only_integer: true }
  validates :item_date, presence: true
  validates :effective_date, presence: true
  validates :status, presence: true
  validates :item_type, presence: true
  # ↑ DB 制約と同等の NOT NULL + 型チェック。inclusion は Form 側の責務
  ```

  **B案: Model にもフルバリデーションを維持**
  - 'DB の最終防衛線'として、Model でも Form と同じバリデーションを持つ
  - 重複コストは許容し、安全性を優先

  **C案: DB 制約を強化し、Model バリデーションを大幅に削減**
  - マイグレーションで NOT NULL + CHECK 制約を追加
  - Model は `belongs_to` の暗黙 presence チェックのみ
  - Form が全バリデーションを担う

- **決定すべき事項**:
  1. Model に残すバリデーションの基準（DB 制約相当のみ or フルバリデーション or DB 制約に委譲）
  2. ドメインルール（inclusion・length 等）は Form のみに集約するか
  3. DB 制約（CHECK 制約等）の追加方針

- **影響範囲**:
  - `backend/app/models/item.rb`（バリデーション削減）
  - `backend/app/models/item_group.rb`（同様の方針を適用）
  - `backend/db/migrate/`（CHECK 制約を追加する場合）

- **議論の流れ**:
  - **オーナー**: 変更履歴（ActivityLog）が残らない直接モデル操作はアーキテクチャとして禁止すべき。Rake タスク・管理画面も Form → Service 経由を徹底する方針を提示
  - **オーナー**: その前提により Model のフルバリデーション維持の必要性がなくなると判断し A案採用を主張

- **決定**: **A案採用** — Model は DB 制約相当（presence + 型チェック）のみ残す。`inclusion`・`length` 等のドメインルールは Form に集約。直接モデル操作は禁止し、Rake タスク・管理画面も Form → Service 経由とする

---

### 3. Serializer 内のモデル操作（責務違反）

- **背景**:
  - `item_detail_serializer.rb` の 33行目と 42行目で、Serializer 内からデータベースクエリを発行している

  **33-40行目（attribute :group）**:
  ```ruby
  attribute :group do |obj|
    {
      id: obj.item_group.id,
      name: obj.item_group.name,
      total_value: obj.item_group.items.sum(:value),    # ← DB集計クエリ
      child_count: obj.item_group.items.where.not(id: obj.id).count  # ← DBフィルタ + カウント
    }
  end
  ```

  **42-53行目（attribute :siblings）**:
  ```ruby
  attribute :siblings do |obj|
    obj.item_group.items.where.not(id: obj.id).map do |sibling|  # ← DBフィルタ + 全件取得
      { id: sibling.id, name: sibling.name, ... }
    end
  end
  ```

  - **問題点**:
    1. Serializer 内で `sum(:value)`・`where.not(...).count`・`where.not(...).map` を実行 — Serializer はレスポンス整形の責務であり、集計・フィルタリングはモデル or サービスの責務
    2. 同じ `items` アソシエーションに対して複数クエリが発生（N+1 リスク）
    3. 前回議論 #16 で'Serializer がアソシエーション解決を自己完結で行う'と決定したが、これは `includes` で事前ロードしたアソシエーションの参照を意図しており、**Serializer 内での新規クエリ発行は想定外**

- **候補案**:

  **A案: Model にドメインメソッドを追加し、Serializer は呼ぶだけにする**
  ```ruby
  # item_group.rb
  def total_value
    items.sum(:value)
  end

  def siblings_of(item)
    items.where.not(id: item.id)
  end

  # item_detail_serializer.rb
  attribute :group do |obj|
    {
      id: obj.item_group.id,
      name: obj.item_group.name,
      total_value: obj.item_group.total_value,
      child_count: obj.item_group.siblings_of(obj).count
    }
  end
  ```
  - クエリ発行元が Model に移るが、Serializer 内でのクエリ発行は依然として発生する
  - N+1 問題は `includes` で緩和可能

  **B案: Controller で必要なデータを事前に用意して Serializer に渡す**
  - Controller（または Service）が集計・フィルタリングを済ませ、Serializer はフラットなデータを整形するだけ
  - ただし前回議論 #16 で'Controller は Serializer に渡すだけ'と決定しており、矛盾する可能性

  **C案: Serializer 用の Presenter / Decorator を導入**
  - Item を Decorator でラップし、`total_value`・`siblings` を事前計算済みの属性として持たせる
  - Serializer は Decorator の属性を参照するだけ

- **決定すべき事項**:
  1. Serializer 内でのクエリ発行をどこまで許容するか
  2. 集計・フィルタリングの責務をどの層に持たせるか（Model / Service / Decorator）
  3. 前回議論 #16 の決定（'Serializer がアソシエーション解決を自己完結'）の解釈整理

- **影響範囲**:
  - `backend/app/serializers/item_detail_serializer.rb`
  - `backend/app/models/item_group.rb`（A案の場合）
  - `backend/app/services/v1/item_groups/`（B案の場合）

- **議論の流れ**:
  - **tech-critic**: `sum` / `where.not` 等の集計・フィルタリングは Serializer の責務外（rules にも明記済み）。A案でモデルにドメインメソッドを追加し、Controller の `includes` で eager load する構成を推奨。C案（Decorator/Presenter）は gem 追加・新ファイル層が必要で MVP には過剰。B案は'Controller は渡すだけ'の前回決定と矛盾するため除外
  - **オーナー**: A案採用に合意

- **決定**: **A案採用** — `ItemGroup#total_value`・`ItemGroup#siblings_of(item)` を Model に追加し Serializer は呼ぶだけ。Controller の `includes: { item_group: :items }` で N+1 対処。Decorator/Presenter は導入しない

---

### 4. Serializers のバージョニング（V1/V2 分離）

- **背景**:
  - 議題 #1（Forms のバージョニング）と同じ問題が Serializers にも存在する
  - API のレスポンス構造は V1 と V2 で変わる可能性が高い（フィールドの追加・削除・構造変更）
  - 現状は `backend/app/serializers/` 直下にフラット配置
  - さらに `item_detail_serializer.rb` 1 ファイルに 5 クラスが同居している（ItemCategory/ItemPaymentMethod/ItemOutflowLabel/ItemMember/ItemDetail）

  ```
  現状:
  app/serializers/
  └── item_detail_serializer.rb  ← 5クラスが同居、バージョン考慮なし
  ```

- **検討事項**:
  - Serializer はレスポンス構造を定義する層であり、API バージョンに直結する
  - Forms（入力）と Serializers（出力）の両方が API バージョンに結合する以上、同じ方針で統一すべき
  - 1 ファイル複数クラスの問題も合わせて解決したい

- **候補案**:

  **A案: Service/Forms と同じ V1 名前空間に統一**
  ```
  app/serializers/
  ├── v1/
  │   ├── item_detail_serializer.rb
  │   ├── item_category_serializer.rb
  │   ├── item_payment_method_serializer.rb
  │   └── ...
  └── shared/
      └── ...（バージョン非依存のSerializer があれば）
  ```

  **B案: 現状維持（フラット + 必要時に分離）**
  - MVP 段階では V2 の予定がなく、YAGNI に基づき現状維持
  - 1 ファイル複数クラスの問題のみ先に解消

- **決定すべき事項**:
  1. Serializers を V1/V2 で分離するか
  2. 1 ファイル複数クラスの解消を先に行うか
  3. Forms・Services・Serializers のバージョニング方針を統一ルールとして定めるか

- **影響範囲**:
  - `backend/app/serializers/` ディレクトリ構成
  - 議題 #1 と合わせて Forms・Serializers の方針を同時決定

- **議論の流れ**:
  - **tech-critic**: A案推奨。Services・Forms が `v1/` に揃う中、Serializers だけフラット配置は不整合。1ファイル5クラスは単一責任原則の違反で今すぐ解消すべき。B案は後から `ItemDetailV2Serializer` と `V1::ItemDetailSerializer` が混在する最悪の状態になりうる。議題 #3 の `sum`/`where` Model 切り出しと同時実施を推奨
  - **オーナー**: A案採用に合意

- **決定**: **A案採用** — `app/serializers/v1/` に移動 ＋ 1クラス1ファイルに分割。Forms・Services・Serializers の namespace を v1/ で統一。議題 #3 の `sum`/`where` Model 切り出しと同時実施

---

### 5. CreateService#call の肥大化

- **背景**:
  - `create_service.rb` の `call` メソッド（約35行）が以下を全て担っている:
    1. `ItemGroup.create!` — グループ作成
    2. `@form.items.map { Item.create!(...) }` — 全 Item 作成（`.presence` による型変換含む）
    3. `ActivityLog.create!` — 操作履歴記録

  ```ruby
  def call
    ActiveRecord::Base.transaction do
      group = ItemGroup.create!(project: @project, name: @form.name)

      items = @form.items.map do |item_form|
        Item.create!(
          project: @project,
          item_group: group,
          item_type: item_form.item_type,
          name: @form.name,
          value: item_form.value,
          # ... 10行以上のフィールド列挙
          payment_method_id: item_form.payment_method_id.presence,
          # ...
        )
      end

      ActivityLog.create!(
        project: @project,
        actor_name: @member&.name || "システム",
        # ...
      )

      items.first
    end
  end
  ```

  - Item 作成部分で `.presence` を繰り返し呼んでおり、Form 側で処理すべき型変換が Service に漏れている
  - 今後バリデーションや副作用が増えると `call` がさらに肥大化する

- **候補案**:

  **A案: private メソッドに分割**
  ```ruby
  def call
    ActiveRecord::Base.transaction do
      group = create_item_group
      items = create_items(group)
      record_activity_log(group)
      items.first
    end
  end

  private

  def create_item_group
    ItemGroup.create!(project: @project, name: @form.name)
  end

  def create_items(group)
    @form.items.map { |item_form| build_item(group, item_form) }
  end

  def build_item(group, item_form)
    Item.create!(...)
  end

  def record_activity_log(group)
    ActivityLog.create!(...)
  end
  ```

  **B案: `.presence` を Form 側に移し、Service は無条件に渡すだけにする**
  - Form の `initialize` で `payment_method_id.presence` 等を処理し、nil 化済みの値を返す
  - Service は `item_form.payment_method_id` をそのまま渡す
  - A案との併用も可能

- **決定すべき事項**:
  1. `call` メソッドの分割粒度（A案のような private メソッド分割で十分か）
  2. `.presence` の処理を Form に移すか
  3. 戻り値を `items.first` ではなく `group`（ItemGroup）にすべきか

- **影響範囲**:
  - `backend/app/services/v1/item_groups/create_service.rb`
  - `backend/app/forms/item_group_form.rb`（B案の場合）

- **議論の流れ**:
  - **オーナー**: `.presence` は Form での Default 値処理として対応すべき。A+B 併用を採用。戻り値は `group`（ItemGroup）が適切
  - **オーナー**: B案の理由として'入力値の型変換・正規化は Form の責務であり、Service が `.presence` を呼ぶのは責務漏れ'

- **決定**: **A案＋B案採用** — `call` を private メソッドに分割し、`.presence` は Form 側で処理。戻り値を `items.first` から `group`（ItemGroup）に変更

---

### 6. CreateService → UpsertService への統合

- **背景**:
  - 現行は `CreateService` のみ実装されており、今後 `UpdateService` が必要になる
  - レビュアーの指摘: 登録と編集で大きく処理が変わらないのであれば、1 Service で管理しても良いのではないか
  - 編集時の想定: ItemGroup は保持しつつ、Items は delete + insert で洗い替える

  **想定される Upsert フロー**:
  ```
  登録（新規）:
    1. ItemGroup を作成
    2. Items を作成
    3. ActivityLog に'作成'を記録

  編集（既存）:
    1. ItemGroup を更新（name 等）
    2. 既存の Items を全件削除
    3. 新しい Items を作成（洗い替え）
    4. ActivityLog に'更新'を記録
  ```

- **検討事項**:

  **Upsert 統合のメリット**:
  - 登録・編集の共通ロジック（Item 作成、ActivityLog 記録）が 1 箇所に集約される
  - Controller が `UpsertService.new(form, project, member).call` の 1 呼び出しで済む
  - 'ItemGroup が既存か否か'で分岐するだけの差分であれば、2 つに分ける理由が薄い

  **Upsert 統合のリスク**:
  - 単一責任の原則（SRP）違反の懸念 — '作成'と'更新'は異なるユースケース
  - 将来、編集時に'変更差分の記録''通知''承認フロー'等の固有処理が追加された場合、Upsert 内の条件分岐が複雑化する可能性
  - Items の洗い替え（delete + insert）は、Installment Allocationの一部の月だけValue変更したい場合にも全件再作成になる — パフォーマンス上の懸念（ただし MVP スコープでは問題にならない規模）
  - テスト設計が'作成のテスト''更新のテスト'で独立すべきだが、Upsert にすると 1 クラスに混在

  **洗い替え方式の妥当性**:
  - ItemGroup 内の Item は'グループで一括管理'が原則（前回議論 #4 / #11 で決定済み）
  - 個別 Item の部分更新は設計上不要（Installment AllocationのValue変更もグループ単位で再作成）
  - delete + insert は実装がシンプルで、Item の不変性（immutable な扱い）を保てる
  - ただし `item.id` が変わるため、外部から Item ID を参照している箇所がないか確認が必要

- **候補案**:

  **A案: UpsertService に統合**
  ```ruby
  class V1::ItemGroups::UpsertService
    def call
      ActiveRecord::Base.transaction do
        group = find_or_create_group
        group.items.destroy_all if @group_id  # 編集時のみ洗い替え
        items = create_items(group)
        record_activity_log(group, @group_id ? 'update' : 'create')
        items.first
      end
    end
  end
  ```

  **B案: Create / Update を分離し、共通ロジックを Concern で共有**
  ```ruby
  module V1::ItemGroups::ItemBuildable
    def create_items(group)
      # 共通の Item 作成ロジック
    end
  end

  class V1::ItemGroups::CreateService
    include ItemBuildable
  end

  class V1::ItemGroups::UpdateService
    include ItemBuildable
  end
  ```

  **C案: MVP は CreateService のみ、UpdateService は後続で判断**
  - 編集機能の実装時に Create と Update の差分を確認し、統合するか分離するか判断
  - 現時点で決定するのは時期尚早（YAGNI）

- **決定すべき事項**:
  1. CreateService と UpdateService を統合するか分離するか
  2. 統合する場合、Items の洗い替え方式（delete + insert）を採用するか
  3. MVP 時点で決定するか、編集機能実装時に判断するか

- **影響範囲**:
  - `backend/app/services/v1/item_groups/create_service.rb`（リネーム or 維持）
  - `backend/app/controllers/api/v1/item_groups_controller.rb`（update アクションの追加時）
  - `backend/spec/services/v1/item_groups/`（テスト構成）

- **議論の流れ**:
  - **オーナー**: A案採用。UpsertService の責務は'ItemGroup + Items の upsert'に限定。将来複雑化した責務（ActivityLog 等）は別 Service に切り出してスリムに保つ方針
  - **tech-critic**: 概ね賛成。ActivityLog を UpsertService に含め続けると'upsert に徹する'方針と矛盾するリスクを指摘
  - **オーナー**: ActivityLog の切り出しも'将来複雑化したタイミングで行う'方針の範囲内。現時点では UpsertService に含める

- **決定**: **A案採用** — UpsertService に統合。責務は'ItemGroup + Items の upsert'に限定。ActivityLog 等の副作用も含むが、複雑化した責務は都度別 Service に切り出してスリムに保つ。洗い替え（delete + insert）採用

---

## 議論ハイライト

### #1 Forms のバージョニング
- **tech-critic**: YAGNI を根拠に B案（フラット維持）を推奨。Form はビジネスロジックを持たないため V2 で構造が変わらない限り再利用できる
- **オーナー**: V2 で特定フィールドが任意になる・追加される場合に 1 ファイルへの分岐混入が発生し影響範囲が読めなくなる、という観点から A案採用を主張 → **A案で決定**

### #2 Model/Form バリデーション責務分離
- **オーナー**: 変更履歴（ActivityLog）が残らない直接モデル操作はアーキテクチャとして禁止すべき。Rake タスク・管理画面も Form → Service 経由を徹底する方針を提示 → それにより Model のフルバリデーション維持の必要性がなくなると判断し **A案で決定**

### #3 Serializer 内のモデル操作
- **tech-critic**: A案推奨。`sum` / `where.not` は Serializer 責務外（rules にも明記済み）。Model にドメインメソッド2本追加 + Controller の `includes` で eager load すれば実装コスト小。C案（Decorator/Presenter）は MVP に対して過剰。B案は前回決定と矛盾
- **オーナー**: A案採用に合意 → **A案で決定**

### #4 Serializers のバージョニング
- **tech-critic**: A案推奨。Services・Forms が `v1/` に揃う中 Serializers だけフラット配置は不整合。1ファイル5クラスは単一責任原則の違反で今すぐ解消すべき。B案は後から v1/v2 混在の最悪状態になりうる。議題 #3 の Model 切り出しと同時実施を推奨
- **オーナー**: A案採用に合意 → **A案で決定**

### #5 CreateService#call の肥大化
- **オーナー**: `.presence` は Form での Default 値処理として対応すべき。入力値の型変換・正規化は Form の責務であり Service が担うのは責務漏れ。A+B 併用＋戻り値を `group` に変更 → **A案＋B案で決定**

### #6 CreateService → UpsertService への統合
- **オーナー**: A案採用。UpsertService の責務は'ItemGroup + Items の upsert'に限定。将来複雑化した責務は別 Service に切り出してスリムに保つ方針
- **tech-critic**: 概ね賛成。ActivityLog を UpsertService に残すと'upsert に徹する'方針と矛盾するリスクを指摘
- **オーナー**: ActivityLog の切り出しも'将来複雑化したタイミングで行う'方針の範囲内。現時点では UpsertService に含める → **A案で決定**

---

最終更新日: 2026-04-06
