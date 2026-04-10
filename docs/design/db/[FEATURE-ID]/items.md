# items

## 概要

全てのInflow・Outflowレコード（Item）。Valueは常に正の値。収支の区別は item_type で行う。Status Projection計算の中核テーブル。

## 設計判断・考慮ポイント

- InflowとOutflowを同一テーブルで管理する設計とした。Status Projectionの集計は対象レコードをApp層で集計し、収支種別による JOIN やフィルタが不要になる。
- `item_date`（Transaction Date）と `effective_date`（Effective Date）の2つの日付を持つ。要件定義 3.1 に基づき、Status Projection・予算枠管理・月次集計の基準日は全て `effective_date` に統一する。`item_date` は発生主義的な参照用。
- `status` は scheduled / settled の2値で、キャンセルは別途 `cancelled_at` の有無で判断する設計とした。status と cancelled_at を独立させた理由は、'予定のキャンセル''済みのキャンセル'の両方を表現する必要があるため。status を3値（scheduled / settled / cancelled）にすると、元が予定だったのか済みだったのかの情報が失われる。
- `outflow_label_id` はOutflowのItemLabel。固定 enum を廃止し、Project Dashboard単位のユーザー定義テーブル（outflow_labels）へ変更した（20260403_壁打ち #2）。メンバーの属性ではなくOutflowの属性として設計。NULL 許容はInflowレコードや分類不要なOutflowに対応するため。
- `estimated_value` は予定時のValueを保持するカラム。済み確定（scheduled→settled）時に value が変わっても、元の予定額を残すことで予実比較が可能になる（20260403_壁打ち #9）。
- 物理削除を許容する設計（要件定義 4.2）。ユーザーの誤登録削除ユースケースに対応。削除履歴は activity_logs で追跡可能。
- `payment_method_id` が NULL 許容なのは、Inflowレコードでは支払い方法が不要なケースがあるため。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id。テナントスコープ |
| item_group_id | uuid | NO | | FK: item_groups.id。単発Itemでも1:1でグループを持つ（NOT NULL統一） |
| category_id | uuid | NO | | FK: categories.id |
| payment_method_id | uuid | YES | NULL | FK: payment_methods.id。Inflowの場合はNULL可 |
| member_id | uuid | YES | NULL | FK: members.id。帰属するメンバー |
| item_type | varchar(20) | NO | | enum: inflow / outflow。収支種別 |
| name | varchar(100) | NO | | Item Name・概要 |
| value | integer | NO | | Value。常に正の値。収支の区別は item_type で行う |
| item_date | date | NO | | Transaction Date（発生主義的な参照用日付） |
| effective_date | date | NO | | Effective Date（Outflow管理・予算枠管理・Status Projectionの基準日） |
| status | varchar(20) | NO | scheduled | enum: scheduled / settled。予定 or 済み |
| estimated_value | integer | YES | NULL | 予定時のValue。予実比較に使用。済み確定後に元の予定額を保持 |
| outflow_label_id | uuid | YES | NULL | FK: outflow_labels.id。OutflowのItemLabel。NULL許容（Inflowや分類不要なOutflow） |
| memo | text | YES | NULL | 自由記述メモ |
| cancelled_at | datetime | YES | NULL | キャンセル日時。NULLなら有効 |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_items_project_id` (project_id) -- テナントスコープ
- `idx_items_effective_date` (project_id, effective_date) -- Status Projection・月次集計の基本インデックス
- `idx_items_category_id` (category_id) -- カテゴリ別集計
- `idx_items_payment_method_id` (payment_method_id) -- 支払い方法別集計
- `idx_items_member_id` (member_id) -- メンバー別集計
- `idx_items_group_id` (item_group_id) -- グループ内Item一覧取得
- `idx_items_outflow_label_id` (outflow_label_id) -- ItemLabel別集計
- `idx_items_status` (project_id, status, effective_date) -- チェック待ちインボックス（scheduled + 過去日付）の検索用

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- `item_group_id` -> item_groups.id (ON DELETE CASCADE)
- `category_id` -> categories.id (ON DELETE RESTRICT)
- `payment_method_id` -> payment_methods.id (ON DELETE RESTRICT)
- `member_id` -> members.id (ON DELETE SET NULL)
- `outflow_label_id` -> outflow_labels.id (ON DELETE SET NULL)

## 状態遷移

```
scheduled ──(済み確定)──> settled
scheduled ──(キャンセル)──> cancelled_at に日時を設定
settled   ──(キャンセル)──> cancelled_at に日時を設定
```

- status は'予定 / 済み'の2値。キャンセルは `cancelled_at` の有無で判断する。
- Status Projectionの集計: `WHERE cancelled_at IS NULL`（対象レコードをApp層で集計）
- 物理削除を許容（ユーザーの誤登録削除ケース）。
