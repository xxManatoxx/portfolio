# item_groups

## 概要

Itemの親子構造（Installment Allocation・一括登録）をまとめるグループ。購入イベント（Parent）に相当する。

## 設計判断・考慮ポイント

- 要件定義 3.1 の'1対Nの親子構造（Installment Allocation対応）'に基づき導入。あらゆるOutflowを'購入イベント（Parent）'と'決済スケジュール（Child = items）'の2層で保持する。
- `total_value` は非正規化カラムとして当初設計していたが、Service Object での整合性維持コストと不整合リスクを考慮し削除した（20260403_壁打ち #10）。合計Valueは子Item（items）を対象レコードをApp層で集計する。
- 定期的なOutflow（サブスク・Operational Fixed Cost・ローン等）も、このグループを使って一括登録される items をまとめる用途で利用可能。ただし、専用の固定費マスタは持たない方針（要件定義 3.1）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id。テナントスコープ |
| name | varchar(100) | NO | | グループのItem Name（親ItemのItem Name） |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_item_groups_project_id` (project_id) -- テナントスコープ

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- items から item_group_id で参照される（1:N）
