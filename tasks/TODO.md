# TODO ([FEATURE-ID])

updated_at: 2026-04-09

## 今やること

- [ ] 初期実装に着手する（Phase 1: 人間主導 + 厳格レビュー）
  - **BE・FE ともに「きろく登録（Item Create）」から着手**
  - API定義は `packages/api-contract/` の Zod スキーマで直接定義する（#19: 別途API設計ドキュメントは作成しない）
  - 方針・複雑度ランキング: [段階的AI駆動移行方針](../docs/guides/段階的AI駆動移行方針.md)
- [ ] バックエンドアーキテクチャ移行（Service → UseCase）
  - 設計書: [backend-architecture-migrate-design.md](../backend-architecture-migrate-design.md)
  - 壁打ち: [20260408_壁打ち_アーキテクチャ設計方針](../docs/discussions/20260408_壁打ち_アーキテクチャ設計方針.md)
  - Phase 0（基盤構築）→ Phase 1（ItemGroup）→ Phase 2（Dashboard）→ Phase 3（Registrations）→ Phase 4（クリーンアップ）
- [ ] effective_date 責務移行（FE → BE）
  - 設計書: [effective-date-migration.md](../docs/design/details/effective-date-migration.md)
  - Phase 4a（BE 後方互換）→ Phase 4b（FE 更新）→ Phase 4c（BE 旧パス削除）
  - アーキテクチャ移行と並行して進行可能

## 次にやること

- [ ] E2E テストをBE・FE接続した状態で回せるように対応する
  - Firebase周り、ログイン画面、新規登録画面周りの整備が必要
- [ ] **[セキュリティ] ItemForm の status フィールドの Mass Assignment 対策**
  - `PERMITTED_ATTRIBUTES` に `status` が含まれており、FE から任意のステータス（`scheduled` / `settled`）で Item を作成可能
  - ビジネスフロー（scheduled → settled）をバイパスできるリスク
  - `status` を許可属性から除外し、BE 側で `"scheduled"` 固定にするか、意図的な仕様か判断が必要
  - 詳細: [壁打ち 議題 21](../docs/archive/discussions/20260408_壁打ち_アーキテクチャ設計方針.md#21-itemform-の-status-フィールド)
- [ ] CORS の設定検討
