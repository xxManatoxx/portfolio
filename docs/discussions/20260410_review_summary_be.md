---
status: open
---

# 20260410 BE レビューサマリー（未対応）

BE レビュー指摘のうち、未対応のActivity Item。対応済みActivity Itemは [アーカイブ](../archive/discussions/20260410_review_summary_be_resolved.md) を参照。

**出典ドキュメント**:
- [BE 全体コードレビュー](../archive/discussions/20260410_be_full_review.md)
- [GitHub Copilot フルレビュー](../archive/discussions/20260410_copilot_full_review.md)
- [エラーハンドリング基盤](../archive/discussions/20260410_error_handling_infra.md)

---

## 🟡 推奨

| # | 出典 | 指摘 | 対応方針 |
|---|------|------|----------|
| BE-21 | BE#8 | ProjectMembership に acts_as_tenant 未適用 | 設計意図を確認し適用 or コメント明記 |
| BE-22 | BE#9 | categories に一意制約がない | `(project_id, name, item_type)` ユニークインデックス追加 |
| BE-23 | BE#10 | members に一意制約がない | `(project_id, user_id)` 部分ユニークインデックス追加 |
| BE-24 | BE#13 | ItemGroups Create/Update の build_items 重複 | 共通化（concern or Repo に統合） |
| BE-25 | BE#15 | ActivityLoggable の actor 解決が冗長 | member から直接 name 取得 or キャッシュ |
| BE-26 | BE#16 | Items::IndexUseCase が Hash を返却 | Value Object（PaginatedResult 等）で返す |
| BE-27 | BE#20 | CreateMemberForm で role デフォルトが "admin" | UseCase 側でデフォルト制御 |
| BE-30 | BE#24 | ProjectSerializer で N+1 リスク | counter_cache or includes 保証 |
| BE-31 | BE#25 | MemberSerializer で N+1 リスク | Finder 側で includes(:work_contract) |
| BE-33 | BE#28 | Serializer Spec が 0 件 | Request Spec + Skooma で基本カバー済。nil 関連のみ検討 |
| BE-34 | BE#29 | Model Spec が 3/14 のみ | CreditCard / UserSetting の Public メソッドのみ追加 |
| BE-35 | BE#34 | UseCase Spec で認可エラーテスト一部欠落 | summary / item_groups show / work_contracts show |
| BE-36 | BE#35 | UseCase Spec でロールバックテスト一部欠落 | register / members update 等 |
| BE-37 | BE#36 | ItemFinder Spec でフィルタ未検証 | payment_method_id 等の context 追加 |
| BE-38 | BE#37 | Request Spec で認証なし 401 テスト欠落 | members / user_settings に追加 |
| BE-39 | BE#38 | Request Spec でテナント分離テスト欠落 | shared_examples 導入後に適用 |
| BE-40 | BE#39 | ItemGroupPolicy Spec で nil membership テスト欠落 | 他 Policy Spec と統一 |
| BE-41 | BE#40 | Item モデルのバリデーションテスト欠落 | value > 0 の境界値テスト追加 |
| BE-42 | BE#41 | item_groups index / bulk の Request Spec なし | Request Spec 追加 |
| BE-43 | BE#42 | application.rb で time_zone 未設定 | `config.time_zone = "Tokyo"` |
| BE-44 | BE#43 | UUID ジェネレータ設定なし | generators で primary_key_type: :uuid 設定 |
| BE-45 | BE#44, Copilot#3 | FirebaseAuthenticator のキャッシュが非スレッドセーフ | Mutex で排他制御 |
| BE-46 | BE#45 | テスト規約のメタデータ名と実装が不一致 | workspace vs authenticated_project を統一 |
| BE-47 | BE#46 | Item Factory のテナント不整合リスク | project を参照するよう修正 |
| BE-48 | BE#49 | FirebaseAuthenticator のキャッシュ有効期間が固定 | Cache-Control: max-age に従う実装に変更 |
| BE-51 | BE#56 | Members::UpdateUseCase で Lost Update | 楽観ロック（lock_version）を検討 |
| BE-52 | BE#57 | WorkContracts::UpdateUseCase で Lost Update | 楽観ロック（lock_version）を検討 |
| BE-53 | Copilot#5 | ActivityLog の非同期化 | トランザクション外に出す or Active Job 検討 |

## 🔵 任意

| # | 出典 | 指摘 | 対応方針 |
|---|------|------|----------|
| BE-54 | BE#17 | ActivityLoggable の "システム" がマジック文字列 | 定数化 |
| BE-55 | BE#47 | render_error の type URI がプレースホルダー | 本番前に適切な URI に変更。URI クラス経由で構築 |
| BE-56 | BE#48 | health_check の version がハードコード | 環境変数 or ファイルから取得 |
| BE-57 | BE#50 | spec_helper.rb の config.order = :random が無効 | 有効化してテスト順序依存を検出 |
| BE-58 | BE#51 | bcrypt gem の使用箇所が不明 | 不要なら除去 |
| BE-59 | BE#58 | Projects::UpdateUseCase で Lost Update | 楽観ロック。頻度極めて低く優先度低 |
| BE-60 | Copilot#9 | 監視設定のコード化 | インフラ IaC 方針決定後に対応 |
| BE-61 | EH#2 | カスタム例外階層の要否 | 現時点 YAGNI。必要時に ApplicationError を追加 |

## 統計

| 🟡 推奨（残） | 🔵 任意 | 合計 |
|---|---|---|
| 28 | 8 | **36** |

---

最終更新日: 2026-04-10
