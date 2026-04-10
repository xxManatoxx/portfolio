# payment_methods

## 概要

支払い方法の共通マスタ。種別ごとの固有テーブル（credit_cards, e_money_accounts）で拡張する STI 的な構造。論理削除（archived_at）対応。

## 設計判断・考慮ポイント

- STI（Single Table Inheritance）ではなく'共通テーブル + 種別ごとの拡張テーブル'の構成を採用した。理由は、種別ごとに保持するカラムが大きく異なり（Institutional CardはSettlement Date・Due Date、電子マネーはCurrent Status Balance管理）、STI では NULL カラムが大量に発生するため。
- `method_type` で種別を管理し、拡張テーブルとの 1:1 関連を制御する。credit_card / e_money 以外の種別（cash / direct_disbursement / other）は固有テーブルを持たない。
- 論理削除（`archived_at`）を採用した理由は categories と同様。過去の items からの参照を維持するため。
- 銀行口座のCurrent Status Balance追跡は行わない方針（要件定義 3.1）。外部要因が多く入力コストに見合わないため。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id |
| method_type | varchar(20) | NO | | enum: credit_card / e_money / cash / direct_disbursement / loan / other |
| name | varchar(50) | NO | | 支払い方法の名称 |
| archived_at | datetime | YES | NULL | 論理削除日時。NULLならアクティブ |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_payment_methods_project_id` (project_id) -- テナント内支払い方法一覧取得
- `idx_payment_methods_archived_at` (project_id, archived_at) -- アクティブな支払い方法のみの絞り込み

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- credit_cards から payment_method_id で 1:1 参照
- e_money_accounts から payment_method_id で 1:1 参照
- items から payment_method_id で参照される（1:N）
