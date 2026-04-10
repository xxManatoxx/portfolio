# credit_cards

## 概要

Institutional Card固有の設定。payment_methods と 1:1 の関係。Settlement Date・Due Dateの情報からEffective Date（effective_date）を自動計算するために使用する。

## 設計判断・考慮ポイント

- payment_methods から分離した拡張テーブルとしている。Institutional Card固有の'Settlement Date→Due Date'の計算ロジックに必要なカラムのみを保持する。
- `project_id` を持たない理由は、payment_methods 経由で間接的にテナントスコープされるため。カラムの重複を避け、正規化を維持した。
- `settlement_offset_months` を導入した理由は、'Deferred Payment''翌々月払い''当月払い'を統一的に表現するため。0=当月、1=翌月、2=翌々月として計算する。
- `closing_day` / `settlement_day` に 31 を設定した場合、月によっては月末日（28, 29, 30）に読み替える処理が Service Object 側で必要になる。DB 側では 1-31 の範囲チェックのみとし、日付の丸め処理はアプリケーションロジックで行う。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| payment_method_id | uuid | NO | | FK: payment_methods.id。一意制約 |
| closing_day | integer | NO | | Settlement Date（1〜31） |
| settlement_offset_months | integer | NO | 1 | 支払月オフセット。0=当月, 1=翌月, 2=翌々月 |
| settlement_day | integer | NO | | Due Date（1〜31） |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_credit_cards_payment_method_id` UNIQUE (payment_method_id) -- 1:1 関係の保証

## リレーション

- `payment_method_id` -> payment_methods.id (ON DELETE CASCADE)
