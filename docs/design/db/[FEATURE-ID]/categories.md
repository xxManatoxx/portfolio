# categories

## 概要

Outflow/Inflowカテゴリのマスタ。論理削除（archived_at）対応。Project Dashboardごとにカスタマイズ可能。

## 設計判断・考慮ポイント

- `item_type`（inflow / outflow）はカテゴリの UI 上の分類表示用として保持する。集計ロジックでは items の item_type で収支を判定するため、このカラムは集計には使用しない。
- 論理削除（`archived_at`）を採用した理由は、過去の items がカテゴリを参照しているため。物理削除すると FK 制約違反になるか、SET NULL で参照情報が失われる。
- `sort_order` を持たせたのは、ユーザーが自分の使用頻度に応じてカテゴリの表示順をカスタマイズしたいという要件に対応するため。
- ~~`icon` は絵文字1文字を想定しているが、varchar(10) としたのは UTF-8 での絵文字のバイト数を考慮したため。~~
- `icon` カラムは削除。MVP段階ではカテゴリ名のみで十分識別可能。アイコンを導入する場合も自由入力ではなく固定種別から選択する形が望ましいため、将来必要になった時点で再設計する。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id |
| item_type | varchar(20) | NO | | enum: inflow / outflow。UI上の分類表示用 |
| name | varchar(30) | NO | | カテゴリ名 |
| sort_order | integer | NO | 0 | 表示順 |
| archived_at | datetime | YES | NULL | 論理削除日時。NULLならアクティブ |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_categories_project_id` (project_id) -- テナント内カテゴリ一覧取得
- `idx_categories_project_type` (project_id, item_type) -- Inflow/Outflow別のカテゴリ一覧取得
- `idx_categories_archived_at` (project_id, archived_at) -- アクティブなカテゴリのみの絞り込み

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- items から category_id で参照される（1:N）
