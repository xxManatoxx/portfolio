# activity_logs

## 概要

Project Dashboard内の操作履歴。操作と同一トランザクション内で同期的に生成する。イベントソーシング的な監査ログとして機能する。

## 設計判断・考慮ポイント

- ~~`updated_at` を持たない追記専用（append-only）テーブルとした。操作ログは一度記録したら変更しないため。これにより、ログの改ざん防止とテーブルの単純化を実現する。~~
- 追記専用（append-only）の運用方針は維持するが、`updated_at` は Rails の `timestamps` で自動付与されるため除外しない（常に `created_at` と同一値）。
- `target_type` + `target_id` のポリモーフィック参照を採用した理由は、対象データ種別が多岐にわたる（item, shift, category, payment_method 等）ため。Rails の polymorphic association ではなく文字列 + ID の組み合わせとし、FK 制約は設けない。対象レコードが物理削除されてもログは残る設計。
- ~~`member_id` が NULL 許容なのは、システムによる自動操作（バッチ処理等）や、操作者のメンバーレコードが後に削除された場合に対応するため。~~
- 操作者は `actor_name`（テキスト）で記録時点の名前をスナップショット保持する方式に変更（20260403_壁打ち 議題4）。理由: ログは過去の事実の記録であり、メンバー削除や名前変更に影響されずに'誰が操作したか'を確実に残すため。
- ~~GoodJob による非同期生成（要件定義 3.3）とした理由は、メインの保存処理のレスポンスタイムに影響を与えないため。ログ生成の遅延は許容可能。~~
- 操作と同一トランザクション内で同期的に INSERT する方針に変更（20260403_壁打ち 議題4）。理由: ログは INSERT 1件で済みパフォーマンス影響は無視できる。非同期にするとジョブ失敗時のログ欠損リスクがあり、操作とログのトランザクション整合性が保証されない。
- `summary` に変更内容のサマリーを保持する。JSON ではなくテキストとしたのは、表示用の人間可読なフォーマットを直接格納するため。構造化データが必要になった場合は jsonb カラムの追加を検討する。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| project_id | uuid | NO | | FK: projects.id。テナントスコープ |
| actor_name | varchar(100) | NO | | 操作者名（記録時点のスナップショット） |
| action | varchar(20) | NO | | enum: create / update / delete / cancel |
| target_type | varchar(50) | NO | | 対象データ種別（item / shift / category / payment_method 等） |
| target_id | uuid | NO | | 対象レコードのID |
| summary | text | NO | | 変更内容のサマリー（Item Name・Value、変更前後の差分等） |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | 追記専用のため常に created_at と同一値 |

## インデックス

- `idx_activity_logs_project_id` (project_id, created_at DESC) -- 降順一覧表示用（最新の操作を先頭に表示）
- `idx_activity_logs_target` (target_type, target_id) -- 特定レコードに対する操作履歴の逆引き

## リレーション

- `project_id` -> projects.id (ON DELETE CASCADE)
