# e_money_histories

## 概要

電子マネーのチャージ・利用履歴。Valueは常に正の値で保持し、history_type（charge / usage）で種別を区別する。対象レコードをApp層で集計してCurrent Status Balanceを算出する。

## 設計判断・考慮ポイント

- チャージと利用を同一テーブルで管理し、`history_type`（charge / usage）で区別する設計とした。`value` は常に正の値で保持する。items テーブルのValue設計（正の値 + item_type で収支区別）と同じ思想。Current Status BalanceはApp層で対象レコードを取得し、charge を加算・usage を減算して算出する。
- `project_id` を持たせた理由は、acts_as_tenant による直接的なテナントスコープを適用するため。e_money_accounts -> payment_methods -> projects の3段 JOIN でスコープするのはクエリコストが高く、誤りも生じやすい。
- `item_id` が NULL 許容なのは、チャージ時にはチャージ元のOutflowレコードが別途存在しない場合があるため。電子マネーでの支払い時のみ items と紐付く。
- 要件定義 3.1 に基づき、チャージはOutflowとしてカウントしない（お金の置き場所が変わるだけ）。電子マネーでの支払い時に items（Outflow）と e_money_histories（usage）の両方にレコードを作成する。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id。テナントスコープ |
| e_money_account_id | uuid | NO | | FK: e_money_accounts.id |
| item_id | uuid | YES | NULL | FK: items.id。利用時に紐付くOutflowレコード。チャージ時はNULL |
| recorded_on | date | NO | | 発生日 |
| description | varchar(100) | NO | | 内容（チャージ元 or 利用先） |
| history_type | varchar(20) | NO | | enum: charge / usage。チャージ or 利用 |
| value | integer | NO | | Value。常に正の値。種別は history_type で区別 |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_e_money_histories_project_id` (project_id) -- テナントスコープ
- `idx_e_money_histories_account_id` (e_money_account_id) -- アカウント別履歴取得
- `idx_e_money_histories_recorded_on` (e_money_account_id, recorded_on) -- 日付範囲でのCurrent Status Balance計算・履歴一覧

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- `e_money_account_id` -> e_money_accounts.id (ON DELETE CASCADE)
- `item_id` -> items.id (ON DELETE SET NULL)
