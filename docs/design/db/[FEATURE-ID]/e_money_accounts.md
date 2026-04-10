# e_money_accounts

## 概要

電子マネー固有の設定。payment_methods と 1:1 の関係。Current Status Balanceは e_money_histories を対象レコードをApp層で集計して算出する。

## 設計判断・考慮ポイント

- 現時点では固有カラムを持たないが、将来の拡張（Current Status Balance上限設定、オートチャージ設定等）に備えてテーブルを分離している。
- Current Status Balanceをカラムとして保持せず、e_money_histories を対象レコードをApp層で集計して算出する設計とした。理由は、Current Status Balanceカラムを持つと e_money_histories との二重管理になり、不整合リスクが発生するため。トレードオフとして、Current Status Balance取得時に毎回集計が必要になるが、1アカウントあたりの履歴件数は限定的であり、パフォーマンス上の問題は発生しにくい。
- `project_id` を持たない理由は credit_cards と同様。payment_methods 経由で間接的にテナントスコープされる。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| payment_method_id | uuid | NO | | FK: payment_methods.id。一意制約 |
| member_id | uuid | YES | NULL | FK: members.id。この電子マネーを主に使用するメンバー |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_e_money_accounts_payment_method_id` UNIQUE (payment_method_id) -- 1:1 関係の保証

## リレーション

- `payment_method_id` -> payment_methods.id (ON DELETE CASCADE)
- `member_id` -> members.id (ON DELETE SET NULL)
- e_money_histories から e_money_account_id で参照される（1:N）
