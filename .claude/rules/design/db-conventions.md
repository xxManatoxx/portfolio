---
paths:
  - "backend/db/**"
  - "docs/design/db/**"
---

# DB 設計規約（PJ固有）

## PK・ID

- 全テーブルの PK に **UUID v7** を採用（連番 ID の IDOR・情報漏洩リスク排除）
- Rails: `config.generators { |g| g.orm :active_record, primary_key_type: :uuid }` で統一

## テナント分離

- `project_id` を全データテーブルに持たせる
- `acts_as_tenant` による自動スコープで他テナントへのデータ漏洩を遮断
- `credit_cards` / `e_money_accounts` は `payment_methods` 経由で間接スコープ

## 金額・日付（ドメイン固有）

- 金額は常に正の値。収支の区別は `entry_type`（income / expense）で行う
- みとおしの集計基準日は `effective_date`（反映日）に統一
- `entry_date`（購入日）は発生主義的な参照用日付

## 削除・キャンセル

- マスタ系テーブル（categories, payment_methods）は論理削除（`archived_at`）
- きろくレコードは物理削除を許容
- キャンセルは削除ではなく `cancelled_at` で状態変更（履歴保持）
