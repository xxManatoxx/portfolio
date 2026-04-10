# projects

## 概要

Resource Management簿のテナント単位（Project Dashboard）。全データは project_id でスコープされる。マルチテナントアーキテクチャの起点。

## 設計判断・考慮ポイント

- テナント分離の単位として導入。1ユーザーが複数Project Dashboardに所属するケースを許容する設計としている（例：'家族のResource Management簿''個人のResource Management簿'の併用）。
- テーブル自体は最小限のカラム構成とし、将来の設定Activity Item（通貨、タイムゾーン等）はカラム追加で対応可能。
- 全データテーブルが project_id を外部キーとして持ち、`acts_as_tenant` で自動スコープを付加する。これにより、コード上でのスコープ漏れを構造的に防止する。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| name | varchar(50) | NO | | Project System Name |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- PK のみ（他テーブルから project_id で参照される側のため、追加インデックスは不要）

## リレーション

- members, categories, payment_methods, item_groups, items, work_contracts, shifts, e_money_histories, activity_logs へそれぞれ 1:N の関係
- 全子テーブルは ON DELETE CASCADE（Project Dashboard削除時に関連データを一括削除）
