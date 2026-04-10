# [FEATURE-ID] [Product Name] MVP DB設計

## 設計方針

- 第3正規形を基本とし、パフォーマンス上の理由がある場合のみ非正規化する
- **全テーブルの PK に UUID v7 を採用する**。連番 ID の API 露出による IDOR・情報漏洩リスクを排除し、時刻ベースのソート可能性を維持する。Rails 7+ の `config.generators { |g| g.orm :active_record, primary_key_type: :uuid }` で統一適用する
- `project_id` を全データテーブルに持たせ、`acts_as_tenant` による自動スコープ付加で他テナントへのデータ漏洩を遮断する（`credit_cards` / `e_money_accounts` は payment_methods 経由で間接的にスコープ）
- カラム名はスネークケース、テーブル名は複数形スネークケース（Rails 規約準拠）
- マスタ系テーブルは論理削除（`archived_at`）、Itemレコードは物理削除を許容
- キャンセルは削除ではなく状態変更（`cancelled_at`）として履歴を保持
- Valueは常に正の値。収支の区別は item_type で行う
- Status Projectionの集計基準日は `effective_date`（Effective Date）に統一する

## ER図

```mermaid
erDiagram
    users ||--o{ members : "has many"
    projects ||--o{ members : "has many"
    projects ||--o{ categories : "has many"
    projects ||--o{ payment_methods : "has many"
    projects ||--o{ item_groups : "has many"
    projects ||--o{ items : "has many"
    projects ||--o{ work_contracts : "has many"
    projects ||--o{ shifts : "has many"
    projects ||--o{ e_money_histories : "has many"
    projects ||--o{ activity_logs : "has many"

    members ||--o| work_contracts : "has one"
    members ||--o{ shifts : "has many"
    members ||--o{ items : "has many"

    payment_methods ||--o| credit_cards : "has one (credit_card type)"
    payment_methods ||--o| e_money_accounts : "has one (e_money type)"
    members ||--o{ e_money_accounts : "has many"
    payment_methods ||--o{ items : "has many"

    e_money_accounts ||--o{ e_money_histories : "has many"

    projects ||--o{ outflow_labels : "has many"
    categories ||--o{ items : "has many"
    outflow_labels ||--o{ items : "has many"

    item_groups ||--o{ items : "has many"

    items ||--o{ e_money_histories : "has many"
    shifts }o--|| items : "generates"

    users ||--o| user_settings : "has one"

    users {
        uuid id PK
        varchar firebase_uid UK
        varchar email UK
        varchar display_name
    }

    user_settings {
        uuid id PK
        uuid user_id FK "UK"
        jsonb settings
    }

    projects {
        uuid id PK
        varchar name
    }

    members {
        uuid id PK
        uuid project_id FK
        uuid user_id FK "nullable"
        varchar name
        varchar role
    }

    categories {
        uuid id PK
        uuid project_id FK
        varchar item_type
        varchar name
        integer sort_order
        datetime archived_at "nullable"
    }

    payment_methods {
        uuid id PK
        uuid project_id FK
        varchar method_type
        varchar name
        datetime archived_at "nullable"
    }

    credit_cards {
        uuid id PK
        uuid payment_method_id FK "UK"
        integer closing_day
        integer settlement_offset_months
        integer settlement_day
    }

    e_money_accounts {
        uuid id PK
        uuid payment_method_id FK "UK"
        uuid member_id FK "nullable"
    }

    e_money_histories {
        uuid id PK
        uuid project_id FK
        uuid e_money_account_id FK
        uuid item_id FK "nullable"
        date recorded_on
        varchar description
        varchar history_type
        integer value
    }

    item_groups {
        uuid id PK
        uuid project_id FK
        varchar name
    }

    outflow_labels {
        uuid id PK
        uuid project_id FK
        varchar name
        integer sort_order
        datetime archived_at "nullable"
    }

    items {
        uuid id PK
        uuid project_id FK
        uuid item_group_id FK
        uuid category_id FK
        uuid payment_method_id FK "nullable"
        uuid member_id FK "nullable"
        varchar name
        integer value
        integer estimated_value "nullable"
        date item_date
        date effective_date
        varchar status
        uuid outflow_label_id FK "nullable"
        text memo "nullable"
        datetime cancelled_at "nullable"
    }

    work_contracts {
        uuid id PK
        uuid project_id FK
        uuid member_id FK "UK"
        integer hourly_wage
        integer transportation_fee
        varchar transportation_fee_unit
        integer closing_day
        integer settlement_day
        integer settlement_offset_months
    }

    shifts {
        uuid id PK
        uuid project_id FK
        uuid member_id FK
        uuid item_id FK
        date work_date
        time start_time
        time end_time
        integer break_minutes
        varchar status
        varchar cancellation_reason "nullable"
        text cancellation_note "nullable"
        datetime cancelled_at "nullable"
    }

    activity_logs {
        uuid id PK
        uuid project_id FK
        varchar actor_name
        varchar action
        varchar target_type
        uuid target_id
        text summary
        datetime created_at
    }
```

## テーブル一覧

| テーブル名 | 概要 | 分類 |
|---|---|---|
| users | Firebase Auth 認証アカウント | 認証 |
| user_settings | ユーザー個人設定（テーマ等） | 認証 |
| projects | Resource Management簿のテナント単位（Project Dashboard） | テナント |
| members | Project Dashboard内の名簿プロファイル | テナント |
| categories | Outflow/Inflowカテゴリのマスタ | マスタ |
| payment_methods | 支払い方法の共通マスタ | マスタ |
| credit_cards | Institutional Card固有設定 | マスタ（拡張） |
| e_money_accounts | 電子マネー固有設定 | マスタ（拡張） |
| outflow_labels | OutflowのItemLabelマスタ | マスタ |
| e_money_histories | 電子マネーのチャージ・利用履歴 | Item |
| item_groups | Itemの親子構造グループ | Item |
| items | 全てのInflow・Outflowレコード（Item） | Item |
| work_contracts | メンバーごとの勤務条件マスタ | マスタ |
| shifts | シフト勤務の記録 | Item |
| activity_logs | Project Dashboard内の操作履歴 | ログ |
