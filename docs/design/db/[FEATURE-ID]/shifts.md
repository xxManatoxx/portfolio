# shifts

## 概要

シフト勤務の記録。登録時に同一トランザクション内でInflow予定（Item: status=scheduled）を作成し、紐付ける。

## 設計判断・考慮ポイント

- shifts と items を分離した理由は、シフトには勤務時間の詳細情報（開始・終了・休憩）があり、items とは異なるドメインモデルであるため。1:1 で紐付けることで、シフト固有の情報と収支情報を独立して管理できる。
- ~~`item_id` が NULL 許容なのは、シフト登録時に Item の自動生成に失敗した場合のリカバリを考慮したため。また、紐付く Item が物理削除された場合にも SET NULL で対応する。~~
- `item_id` は NOT NULL とする（20260403_壁打ち 議題4と同じ方針）。シフト登録とInflow予定（Item）の作成は同一トランザクション内で行うため、片方だけ成功するケースは発生しない。失敗時は両方ロールバックされる。
- キャンセル時のフローは要件定義 3.2 に基づく。レコードの削除ではなく `status: cancelled` への変更とし、`cancellation_reason` を必須入力とする。これにより、'なぜシフトがなくなったか'のトラッキングが可能になる。
- キャンセル時に紐付く Item のValueを 0 円に更新する（レコードは残す）設計とした。Item を削除しない理由は、Status Projectionの集計に影響を与えず、かつキャンセル前後の変化をトレースしやすくするため。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id。テナントスコープ |
| member_id | uuid | NO | | FK: members.id |
| item_id | uuid | NO | | FK: items.id。同一トランザクション内で作成されるInflow予定との紐付け |
| work_date | date | NO | | 勤務日 |
| start_time | time | NO | | 開始時間 |
| end_time | time | NO | | 終了時間 |
| break_minutes | integer | NO | 0 | 休憩時間（分） |
| status | varchar(20) | NO | scheduled | enum: scheduled / cancelled |
| cancellation_reason | varchar(20) | YES | NULL | enum: sick_leave / store_reason / personal / other。キャンセル時必須 |
| cancellation_note | text | YES | NULL | キャンセル補足メモ |
| cancelled_at | datetime | YES | NULL | キャンセル日時 |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_shifts_project_id` (project_id) -- テナントスコープ
- `idx_shifts_member_id` (member_id) -- メンバー別シフト一覧
- `idx_shifts_work_date` (project_id, work_date) -- 月次カレンダー・リスト表示用
- `idx_shifts_item_id` (item_id) -- Item からの逆引き

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
- `member_id` -> members.id (ON DELETE CASCADE)
- `item_id` -> items.id (ON DELETE CASCADE)

## 状態遷移

```
scheduled ──(キャンセル)──> cancelled（cancellation_reason 必須入力）
```

- 登録時: 紐付く Item を同一トランザクション内で作成。`value` = 時給計算額, `estimated_value` = 同額, `status` = `scheduled`
- キャンセル時: `status = cancelled`, `cancelled_at` に日時を設定, `cancellation_reason` に理由を設定
- キャンセル時に紐付く Item の `value` を 0 円に更新（`estimated_value` は元の予定額のまま残す）
