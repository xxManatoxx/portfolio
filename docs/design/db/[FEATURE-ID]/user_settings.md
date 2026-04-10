# user_settings

## 概要

ユーザーごとの個人設定を管理するテーブル。現在はテーマ設定を保持し、将来的に他の個人設定（通知設定・言語設定など）をJSONBカラムに追加拡張できる設計とする。users と 1対1 の関係を持ち、ユーザー登録時に合わせて作成される。

## 設計判断・考慮ポイント

- `settings` カラムは `jsonb` 型とし、設定Activity Itemの追加時にマイグレーションなしで対応できるようにする
- 初期値として `{ "theme": "starfield" }` を保持する
- `project_settings` とは分離し、あくまでユーザー個人の見た目・操作設定のみを対象とする
- `acts_as_tenant` のスコープ外（project非依存）とする。ユーザーがProject Dashboardを跨いでも設定は共通

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| user_id | uuid | NO | | FK: users.id |
| settings | jsonb | NO | `{"theme":"starfield"}` | ユーザー個人設定のJSONBオブジェクト |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_user_settings_user_id` (user_id) UNIQUE -- ユーザーごとに1レコード保証

## リレーション

- `user_id` -> users.id (ON DELETE CASCADE)
