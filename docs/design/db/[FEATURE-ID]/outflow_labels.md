# outflow_labels

## 概要

OutflowのItemLabel（Organization Group・子供・個人等）のマスタ。Project Dashboardごとにユーザーが自由に定義可能。論理削除（archived_at）対応。

## 設計判断・考慮ポイント

- 当初は items.outflow_label を固定 enum（organization / child / personal）として設計していたが、壁打ちレビュー（20260403_壁打ち #2）で'Project Dashboardごとにユーザーが自由にLabelを定義できるべき'と判断し、独立テーブルに変更した。
- categories と同様にProject Dashboard単位で管理し、論理削除で過去の items からの参照を維持する。
- `sort_order` を持たせ、ユーザーが使用頻度に応じて表示順をカスタマイズ可能にする。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id |
| name | varchar(30) | NO | | ItemLabel名（例: Organization Group、子供、個人） |
| sort_order | integer | NO | 0 | 表示順 |
| archived_at | datetime | YES | NULL | 論理削除日時。NULLならアクティブ |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_outflow_labels_project_id` (project_id) -- テナント内ItemLabel一覧取得
- `idx_outflow_labels_archived_at` (project_id, archived_at) -- アクティブなLabelのみの絞り込み

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- items から outflow_label_id で参照される（1:N）
