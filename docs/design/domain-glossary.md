# ドメイン用語辞書（ユビキタス言語集）

本ドキュメントは、プロジェクト「Ground Control」で使用するドメイン用語を統一管理するものです。
FE・BE・設計ドキュメントにおいて、同じ概念には同じ名前を使用してください。

updated_at: 2026-04-10

---

## 凡例

| 列 | 説明 |
|---|---|
| 内部名 | コード・DB・APIで使用する英語名 |
| ドキュメント統一名 | 設計書・資料で使用する日本語名 |
| 画面表示名 | ユーザーに見せる日本語名 |

---

## 1. コア概念

| 内部名 | ドキュメント統一名 | 画面表示名 | 説明 |
|--------|-------------------|-----------|------|
| projection | Status Projection | ステータス予測 | 特定時点のリソース予測。Inventory と並び、戦略的な意思決定の基盤となる |
| project | Project Dashboard | プロジェクト | リソース管理を統括する単位。部門・拠点・プロジェクト等の単位で分離可能 |
| entry | Resource Entry | リソース入力 | リソースの供給（Supply）または配分（Allocation）の最小単位 |
| category | 資源カテゴリ | カテゴリ | リソースの種類（Operational Cost、Infra Cost、Human Resource等） |
| settlement_method | 決済/実行手段 | 手法 | リソース実行の物理的な手段（Institutional Billing、内部クレジット等） |

## 2. スケジュール・サイクル

| 内部名 | ドキュメント統一名 | 画面表示名 | 説明 |
|--------|-------------------|-----------|------|
| posting_date | Posting Date | 実行日 | リソースが物理的に移動・計上される日。ダッシュボードの集計基準日 |
| transaction_date | Transaction Date | 発生日 | 契約上の発生日、または領収日等の参照用日付 |
| closing_day | Settlement Date | 締切日 | サイクル決済における計算期間の区切り日 |
| settlement_day | Due Date | 支払/計上期限 | 実計上が行われる期限日 |

## 3. リソース種別

| 内部名 | ドキュメント統一名 | 画面表示名 | 説明 |
|--------|-------------------|-----------|------|
| supply | Resource Supply | 供給 | リソースの流入（調達・補充）。item_type = supply |
| allocation | Resource Allocation | 配分 | リソースの割り当て・消費。item_type = allocation |
| scheduled | 予定 | 予定 | 未実行の予約・計画段階 |
| settled | 確定 | 確定 | 既に移動・計上が完了した段階 |

## 4. 決済・サイクル定義

| 内部名 | ドキュメント統一名 | 画面表示名 | 説明 |
|--------|-------------------|-----------|------|
| institutional_billing | Institutional Payment | 法人決済 | 締日・支払期限を持つ後払い決済サイクル |
| digital_asset | Digital Asset | デジタルアセット | チャージ済みの社内クレジット等 |
| direct_transfer | Direct Transfer | 直接移動 | 口座間移動等のダイレクトな計上 |
| internal_order | Internal Order | 内部オーダー | 部門間移動等 |

## 5. 稼働リソース (Operational Resources)

| 内部名 | ドキュメント統一名 | 画面表示名 | 説明 |
|--------|-------------------|-----------|------|
| resource_agreement | Service Agreement | 稼働契約 | 外部リソースやメンバーとの稼働に関する契約条件 |
| unit_rate | Unit Rate | 単価 | 時間単価、あるいは基本ユニット単価 |
| overhead_allowance | Fixed Overhead | 運用固定費 | 稼働に付随して発生する一律の運用コスト |
| operational_shift | Resource Shift | 稼働ログ | 実際のリソース稼働実績の記録 |

## 6. タグ・分類 (Classification)

| 内部名 | ドキュメント統一名 | 画面表示名 | 説明 |
|--------|-------------------|-----------|------|
| allocation_tag | Allocation Tag | タグ | 配分リソースを任意の軸（部門、特定の戦略プロジェクト等）で分類するラベル |
