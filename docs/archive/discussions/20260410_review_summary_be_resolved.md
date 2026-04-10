---
status: archived
---

# 20260410 BE レビューサマリー（対応済み）

BE レビュー指摘のうち、対応完了したActivity Itemのアーカイブ。

**出典ドキュメント**:
- [BE 全体コードレビュー](20260410_be_full_review.md)
- [GitHub Copilot フルレビュー](20260410_copilot_full_review.md)
- [エラーハンドリング基盤](20260410_error_handling_infra.md)

---

## 良い点

- Controller の薄さが一貫。全 Controller が UseCase に委譲
- Base UseCase の `call → execute` パターンで認可漏れを構造的に防止
- `persist` 命名の統一。Model#save との混同なし
- ApplicationPolicy のデフォルト deny（ホワイトリスト方式）
- UUID 主キーが全テーブルで一貫。FK 制約も網羅
- Skooma による OpenAPI スキーマ検証、Bullet の N+1 検知
- ApiEnums の一元管理、Value Object の `freeze` による不変性

## 対応内容

| No | 重要度 | 指摘 | 対応内容 |
|---|---|---|---|
| BE-1 | 🔴 | CORS 設定が未有効化 | 環境変数 `CORS_ALLOWED_ORIGINS` で origin を指定する形に有効化 |
| BE-2 | 🔴 | rack-attack 初期化ファイルが未作成 | 認証 EP に 20req/min、全 API に 300req/min の throttle を設定 |
| BE-3 | 🔴 | acts_as_tenant の require_tenant が無効 | `require_tenant = true` を有効化。公開 EP は TenantOptional concern で明示的スキップ |
| BE-4 | 🔴 | エラーレスポンス形式の不統一 | ErrorHandling Concern 新設。`render_error` に `field_errors:` オプション追加、FormValidatable を統一形式に変更。`RecordInvalid` / `RecordNotUnique` の rescue 追加 |
| BE-5 | 🔴 | Project に has_many :activity_logs が欠落 | `has_many :activity_logs, dependent: :destroy` を追加 |
| BE-6 | 🔴 | Category / PaymentMethod の dependent 欠落 | `dependent: :restrict_with_error` を追加 |
| BE-7 | 🔴 | UseCase 内で Model を直接 new（6箇所） | 各 Repo に build メソッドを追加し委譲 |
| BE-8 | 🔴 | ActivityLoggable 内で ActivityLog.new 直接呼出 | ActivityLogRepository に `build_and_persist` を追加 |
| BE-9 | 🔴 | UserSettings UseCase が PublicBaseUseCase を継承 | `AuthenticatedBaseUseCase` 新設 + `UserSettingPolicy` 新設で認可漏れ検知を有効化 |
| BE-10 | 🔴 | ItemSearchForm の SORT_OPTIONS が二重管理 | `SORT_OPTIONS` を削除し `ApiEnums::ENTRY_SORT` を参照する形に変更 |
| BE-11 | 🔴 | ItemSearchForm の effective_date_before にフォーマット検証なし | `YYYY-MM-DD` フォーマットバリデーション追加 |
| BE-12 | 🔴 | Serializer で手動ハッシュ展開（Alba 未使用） | Alba の association 統一。CategoryOutflowSummarySerializer 新設。AuthResultSerializer を Alba 化 |
| BE-13 | 🔴 | DashboardSummaryQuery が v1/ Value Object に直接依存 | DashboardSummary/Outlook/MonthlyFlow/CategoryOutflowSummary を v1/ からルートに移動しバージョン非依存化 |
| BE-14 | 🔴 | Form Spec が 3/8 のみ（5件欠落） | 欠落していた 5 Form の Spec を作成（境界値テスト重点） |
| BE-15 | 🔴 | MemberFinder Spec が存在しない | eager load / テナント分離 / ソート順の Spec を作成 |
| BE-16 | 🔴 | Request Spec 異常系で OpenAPI スキーマ検証欠落 | 13箇所の異常系 Request Spec に `conform_response_schema` を追加 |
| BE-17 | 🔴 | テナント分離 shared_examples が未整備 | `shared_examples "an_isolated_resource"` を作成し item_groups_spec にサンプル適用 |
| BE-18 | 🔴 | ItemGroups::UpdateUseCase で Lost Update | tx 内 `find_for_update` による悲観ロック追加 |
| BE-19 | 🔴 | ItemGroups::DestroyUseCase で削除・更新の競合 | tx 内 `find_for_update` による悲観ロック追加 |
| BE-20 | 🟡 | OutflowLabel の dependent 欠落 | `dependent: :nullify` を追加（BE-6 と併せて対応） |
| BE-28 | 🟡 | DashboardSummarySerializer で .map 展開 | CategoryOutflowSummarySerializer 新設（BE-12 と併せて対応） |
| BE-29 | 🟡 | AuthResultSerializer が Alba 未使用 | Alba::Resource に統一（BE-12 と併せて対応） |
| BE-32 | 🟡 | ItemFinder の Date.parse に例外ハンドリングなし | BE-11 の日付フォーマットバリデーション追加で解消 |
| BE-49 | 🟡 | Auth::RegisterUseCase で RecordNotUnique が 500 | `RecordNotUnique` を rescue し既存ユーザーを返却 |
| BE-50 | 🟡 | WorkContracts::CreateUseCase で RecordNotUnique が 500 | ErrorHandling に `RecordNotUnique` → 409 Conflict の rescue 追加 |

## BE エラーハンドリング基盤（対応済み）

| # | 議題 | 対応内容 |
|---|------|----------|
| EH-1 | ErrorHandling Concern 抽出 | BE-4 で対応。Concern の責務範囲とレスポンス形式を統一 |

## 追加対応

| 対応内容 | 説明 |
|---|---|
| OpenAPI エラーレスポンス定義 | 全エンドポイントに 401/403/404/422 のエラースキーマを追加。`ErrorResponseSchema` / `ValidationErrorResponseSchema` を新設 |

## 統計

| 対応済み 🔴 必須 | 対応済み 🟡 推奨 | 合計 |
|---|---|---|
| 19 | 6 | **25** |

---

対応日: 2026-04-10
アーカイブ日: 2026-04-10
