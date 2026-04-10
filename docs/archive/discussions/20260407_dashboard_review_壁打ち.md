---
status: resolved
---

# 20260407_壁打ち ダッシュボード画面レビュー指摘

本ドキュメントは、ダッシュボード画面実装のレビュー指摘に対する議論内容を記録するものです。

---

## 対象ドキュメント

- [CategoryOutflowChart.tsx](../../../../web/src/features/dashboard/components/CategoryOutflowChart.tsx)
- [dashboard_summary_service.rb](../../../../backend/app/services/v1/dashboard_summary_service.rb)
- [layout.tsx](../../../../web/src/app/layout.tsx)
- [dashboards_spec.rb](../../../../backend/spec/requests/api/v1/dashboards_spec.rb)

---

## 決定事項サマリー

以下は各議題で**決定済み**の事項と、**未決定（要検討）** の事項の一覧です。詳細は各議題を参照してください。

**カラム定義**:
- `実装済`: コードへの反映が完了したら `[x]` にする。議論で決定しただけでは `[ ]` のまま
- `#`: 議題番号
- `議題`: 議題タイトル
- `決定内容` / `検討ポイント`: 決定内容または未決定の論点の要約（1行）

### 決定済み

| 実装済 | # | 議題 | 決定内容 |
|:------:|---|------|----------|
| [ ] | 3 | Service 責務分離 + メソッド共通化（指摘5, 7） | 案D: Item Model に scope(`active`, `for_period`, `by_type`) + `net_value` を追加。Service はオーケストレーションのみ |
| [ ] | 1 | 共通レイアウト（指摘1-3） | 案C: 見た目・構造のみ含める（AppShell / Header / Sidebar / BottomNav）。ナビリンクは `#` で非活性。ルーティング連携・認証ガードは別タスク |
| [ ] | 2 | CategoryOutflowChart 処理分離（指摘4） | 案A: `aggregateForDisplay` を `utils/` に分離。DonutChart の useMemo は同居のまま |
| [ ] | 4a | sum_by_type 統一（指摘6） | `calculate_balance_outlook` で `sum_by_type` を使うように統一する |
| [ ] | 4b | Service Spec 追加（指摘8） | Service 単体テストを追加する |

### 未決定（要検討）

なし（全議題決定済み）

---

## 議題一覧

### 1. 共通レイアウト未実装（指摘1-3: Sidebar / BottomNav / Header がない）

- **背景**: レビューでPC表示のサイドバー、スマホ表示のメニューバー、ヘッダーがないと指摘。`layout.tsx` には Provider のみでレイアウトコンポーネントが存在しない。
- **議論の流れ**:
  - 初回: 全エージェントが案B（別タスク切り出し）を推奨
  - ユーザー反論:'ダッシュボードはシステムの顔なので一緒に対応でも良いのでは'
  - 再議論: 折衷案C（見た目・構造のみ含める）が有力に。ナビの遷移先が未実装でも'アプリとしての見た目'は確保できる
- **決定事項**:
  - **案C（折衷）で進める**
  - 実装スコープ:
    - `AppShell`（全体のレイアウト枠）
    - `Header`（ロゴ + 設定アイコン）
    - `Sidebar`（PC表示: ナビActivity Itemリスト。リンクは `#`）
    - `BottomNav`（モバイル表示: ボトムタブバー。リンクは `#`）
    - レスポンシブ切り替え（TailwindCSS ブレークポイント）
  - 除外スコープ（別タスク）:
    - 実際のページ遷移（Next.js Link の href 設定）
    - ナビのアクティブ状態表示
    - 認証ガード・リダイレクト処理
- **影響範囲**:
  - `web/src/components/layout/` 新規作成
  - `web/src/app/layout.tsx` または `web/src/app/(authenticated)/layout.tsx`

### 2. CategoryOutflowChart の処理分離（指摘4）

- **背景**: `aggregateForDisplay`（上位4件+その他に集約）と `DonutChart` 内の `useMemo`（SVGセグメント計算）がコンポーネントファイルに含まれている。処理系をここでやるべきかという指摘。
- **議論の流れ**:
  - 全エージェント一致で案A
  - `aggregateForDisplay` は純粋関数で、既存の `utils/format.ts` と同パターン。テスト容易性・再利用性の観点から分離が妥当
  - DonutChart の `useMemo` はSVG描画パラメータ計算であり、コンポーネントの描画責務の範囲内。分離する必然性なし
- **決定事項**:
  - **案A で進める**: `aggregateForDisplay` を `utils/aggregateCategoryOutflows.ts` に分離。DonutChart の useMemo は同居のまま
- **影響範囲**:
  - `web/src/features/dashboard/utils/aggregateCategoryOutflows.ts` 新規作成
  - `web/src/features/dashboard/components/CategoryOutflowChart.tsx` から import に変更
  - テスト追加: `__tests__/aggregateCategoryOutflows.test.ts`

### 3. Service の責務分離 + メソッド共通化（指摘5, 7）

- **背景**: `DashboardSummaryService`（96行）が日付範囲算出・Value集計・pending_check カウント・カテゴリ別集計を一手に担っている。Values 等への責務分離が必要かという指摘。指摘7のメソッド共通化は共通メソッドの置き場所に関わるため、セットで議論。
- **議論の流れ**:
  - 4つの案を比較検討:
    - **案A**: 現状維持（Service 内で共通化のみ）→ 規約との矛盾が2点あり根拠が弱い
    - **案B**: Query Object に分離 → Query Object の適用条件（3つ以上の JOIN、複雑なサブクエリ）を満たさないため **除外**
    - **案C**: Model Scope + Value Object → VO にする実益が薄い（Serializer なし、Hash で返却）ため **過剰**
    - **案D**: Model Scope に集計を委譲 + Service はオーケストレーションのみ → **最有力**
  - 規約との整合性を確認:
    - Service の定義'すべてのデータ更新を実行'に対し、DashboardSummaryService はデータ更新を行わない
    - `architecture.md` に'集計・フィルタリングは Model のドメインメソッドに委譲'と明記されている
  - Item モデル肥大化リスクについて: 追加する scope（`active`, `for_period`, `by_type`）と集計メソッド（`net_value`）は汎用的で、他のユースケース（Item一覧のフィルタ等）でも再利用可能
- **決定事項**:
  - **案D で進める**: Item Model に scope + 集計メソッドを追加し、Service はオーケストレーションのみとする
- **検討事項**:
  - なし（確定）
- **具体イメージ**:
    ```ruby
    # Item モデルに追加
    scope :active, -> { where(cancelled_at: nil) }
    scope :for_period, ->(range) { where(effective_date: range) }
    scope :by_type, ->(type) { where(item_type: type) }
    def self.net_value = by_type("inflow").sum(:value) - by_type("outflow").sum(:value)

    # Service はオーケストレーションのみ
    base = @project.items.active
    { current_month_balance_outlook: base.for_period(current_month_range).net_value, ... }
    ```

### 4. 即修正可能な指摘（指摘6, 7, 8）

- **背景**: sum_by_type の未使用（指摘6）、メソッド共通化（指摘7）、Service Spec の不在（指摘8）はいずれも明確な改善点。方針確認なしで修正可能か。
- **議論の流れ**:
  - 全エージェント一致で'方針議論不要、即修正でよい'
  - ただし指摘7（メソッド共通化）については、共通化したメソッドの置き場所が議題3（Service 責務分離）の結論に依存するため、議題3とセットで対応する
- **決定事項**:
  - **指摘6**: `calculate_balance_outlook` で `sum_by_type` を使うように統一する → **即修正**
  - **指摘7**: 議題3（Service 責務分離）の結論に合わせて対応する → **議題3 と合流**
  - **指摘8**: Service 単体テストを追加する → **即修正**
- **検討事項**:
  - なし（指摘6, 8 は確定。指摘7 は議題3 に統合済み）

---

## 議論ハイライト

- **議題1（指摘1-3）**: 初回は案B（別タスク）で全員一致 → ユーザー反論'システムの顔'→ 再議論で案C（見た目のみ含める）に決定
- **議題2（指摘4）**: 全エージェント一致で案A。`aggregateForDisplay` のみ utils に分離、useMemo は同居のまま
- **議題3（指摘5, 7）**: 4案を比較し、案D（Model Scope + Service オーケストレーション）に決定。規約'集計は Model に委譲'が根拠
- **議題4（指摘6, 8）**: 全エージェント一致で即修正確定。指摘7 は議題3 に統合

---

最終更新日: 2026-04-07
