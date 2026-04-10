# members

## 概要

Project Dashboard内の名簿プロファイル。User紐付けあり（招待済み）/ なし（タグ付け専用）の両方を許容する。

## 設計判断・考慮ポイント

- User と Member を分離した設計の理由は、'認証アカウントを持たないがResource Management簿上では存在するメンバー'（子供、ペット等）をタグ付け専用プロファイルとして表現するため。user_id が NULL のレコードがこれに該当する。
- `user_id` の UNIQUE 制約は `WHERE user_id IS NOT NULL` の部分インデックスとしている。NULL のレコードは複数存在しうるため、通常の UNIQUE 制約では実現できない。
- role カラムは将来の権限管理に備えて初期から用意しているが、MVP では一律 admin 相当で運用する。enum 値を DB レベルではなく varchar で保持しているのは、Rails の enum 機能で管理し、値の追加時にマイグレーション不要とするため。
- ON DELETE SET NULL（user_id）としたのは、User が退会してもProject Dashboard内のメンバープロファイルと過去データを保持するため。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id。テナントスコープ |
| user_id | uuid | YES | NULL | FK: users.id。NULL = タグ付け専用プロファイル（子供・ペット等） |
| name | varchar(50) | NO | | メンバー表示名 |
| role | varchar(20) | NO | admin | enum: admin / editor / viewer。MVPでは一律 admin 相当 |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_members_project_id` (project_id) -- テナント内メンバー一覧取得
- `idx_members_user_id` (user_id) -- ログインユーザーの所属Project Dashboard検索
- `idx_members_project_user` UNIQUE (project_id, user_id) WHERE user_id IS NOT NULL -- 同一Project Dashboardへの二重招待防止

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- `user_id` -> users.id (ON DELETE SET NULL)
