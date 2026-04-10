# work_contracts

## 概要

メンバーごとの勤務条件マスタ。シフトのInflow見込み計算に使用する。

## 設計判断・考慮ポイント

- members と 1:1 の関係とした（member_id に UNIQUE 制約）。理由は、MVP では1メンバー=1勤務先を想定しているため。将来的に副業対応が必要になった場合は UNIQUE 制約を外して 1:N に拡張可能。
- `transportation_fee_unit`（daily / monthly）を導入した理由は、交通費の支給形態が勤務先によって異なるため。日額の場合はシフト回数に応じた乗算、月額の場合は固定額としてInflow予定に反映する。
- `closing_day` / `settlement_day` / `settlement_offset_months` の構成は credit_cards と同じパターン。Main Performance RevenueのSettlement Date→Due Dateサイクルを表現する。これにより、シフト登録時に effective_date（給料日）を自動計算できる。
- 正社員・月給制の場合は、このテーブルは使用せず、固定額の'Inflow予定'を items に直接入力する運用を想定（要件定義 3.2）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id。テナントスコープ |
| member_id | uuid | NO | | FK: members.id。一意制約 |
| hourly_wage | integer | NO | | 時給（円） |
| transportation_fee | integer | NO | 0 | 交通費 |
| transportation_fee_unit | varchar(10) | NO | daily | enum: daily / monthly |
| closing_day | integer | NO | | Main Performance Revenue計算のSettlement Date（1〜31） |
| settlement_day | integer | NO | | Main Performance RevenueDue Date（1〜31） |
| settlement_offset_months | integer | NO | 1 | 支払月オフセット。0=当月, 1=翌月 |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_work_contracts_project_id` (project_id) -- テナントスコープ
- `idx_work_contracts_member_id` UNIQUE (member_id) -- 1:1 関係の保証、メンバーからの逆引き

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- `member_id` -> members.id (ON DELETE CASCADE)
