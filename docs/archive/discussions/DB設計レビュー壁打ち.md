---
status: resolved
---

# DB設計レビュー壁打ちログ

本ドキュメントは、プロジェクト'[Project Name] ([Product Name])'のDB設計（schema.md / tables.md）に対するレビュー結果を議論し、設計判断の経緯を記録するためのワーキングファイルです。

> [!IMPORTANT]
>
> - 本討論に基づき更新されるドキュメント： [schema.md](../../../design/db/schema.md) / [tables.md](../../../design/db/tables.md)

---

## 全論点一覧（統合）

### 第1回レビュー（初期DB設計の問題点）

| 反映 | # | 論点 | 重要度 | ステータス |
|:----:|---|---|---|---|
| [x] | 1 | 振替（Transfer）の設計方針 | 重大 | 決定（電子マネーのみCurrent Status Balance管理、accounts → payment_methods へ転換） |
| [x] | 2 | transaction_type の所在 | 重大 | 決定（B案: value を符号付きに） |
| [x] | 3 | fixed_costs に member_id がない | 重大 | 解消（fixed_costs 廃止） |
| [x] | 4 | fixed_costs に transaction_type がない | 重大 | 解消（fixed_costs 廃止） |
| [x] | 5 | workspace_members のインデックス方針 | 中 | 決定（Partial Unique Index） |
| [x] | 6 | initial_balance の通貨単位と必要性 | 中 | 決定（削除） |
| [x] | 7 | repeat_day の表現ルール | 中 | 解消（fixed_costs 廃止） |
| [x] | 8 | 論理削除の方針 | 中 | 決定（archived_at による論理削除） |
| [x] | 9 | fixed_costs → transactions の追跡 | 軽微 | 解消（fixed_costs 廃止） |

### 追加論点（fixed_costs 廃止）

| 反映 | # | 論点 | 重要度 | ステータス |
|:----:|---|---|---|---|
| [x] | - | fixed_costs テーブルの必要性 | 重大 | 決定（廃止。UI の一括登録機能で代替） |

### 第2回レビュー（実装観点）

| 反映 | # | 論点 | 重要度 | ステータス |
|:----:|---|---|---|---|
| [x] | 10 | 開始Current Status Balanceの保持方法 | 重大 | 決定（transactions でCurrent Status Balance調整として登録） |
| [x] | 11 | シフト管理テーブルの MVP スコープ | 重大 | 決定（MVP に含める） |
| [x] | 12 | アクティビティログテーブルの MVP スコープ | 重大 | 決定（MVP に含める） |
| [x] | 13 | 親子構造（Installment Allocation）の集計ルール | 中 | 決定（transaction_groups で解決、parent_id 削除） |
| [x] | 14 | e_money 同時作成の整合性保証 | 中 | 決定（Service層のトランザクションで括る） |
| [x] | 15 | 返金・キャンセルの扱い | 中 | 決定（cancelled_at + transaction_cancellations 新設） |
| [x] | 16 | closing_day / settlement_day の末日表現 | 軽微 | 決定（1〜31、31=末日、丸め処理で対応） |
| [x] | 17 | e_money_accounts テーブルの必要性 | 軽微 | 決定（残す。member_id を追加） |
| [x] | 18 | 要件定義のセクション番号重複 | 軽微 | 解消済み（ドメイン用語反映時に修正） |

---

## 論点1：振替（Transfer）の設計方針

### 背景

現在の `transactions` テーブルには `account_id` が1つしかない。しかし振替（口座A → 口座B への資金移動）は'出金元'と'入金先'の2つの口座が関わる。

`categories.transaction_type` に `transfer` が定義されているが、具体的な実装方針が未定。

### 前提の確認：口座Current Status Balanceの追跡は必要か？

この論点の設計難易度は'口座ごとのCurrent Status Balance管理'が必要かどうかで大きく変わる。

#### パターンA：口座Current Status Balanceを追跡する場合

```
口座Aの現在Current Status Balance = initial_balance + Σ(inflow) - Σ(outflow)
家庭全体の預Strategic Reserve = Σ(全口座の現在Current Status Balance)
```

- `initial_balance` が意味を持つ
- 振替は'家庭全体のお金は変わらないが、口座間で移動する'操作
- 振替を正しく記録しないと、口座Current Status Balanceが実態とずれる

#### パターンB：口座を分類ラベルとして使う場合

- `initial_balance` は不要（削除可能）
- 口座は'どこから払ったか'の分類にすぎない
- 振替の概念が大幅に簡略化される（そもそも記録不要になる可能性も）

### 議論

**Q: 口座Current Status Balanceの追跡は [Product Name] の要件として必要か？**

### 議論ログ

#### 電子マネーの存在から見えてくるもの

当初は'銀行口座''Institutional Card'を想定していたが、PayPayやSuica等の電子マネーを考慮すると、'口座間の資金移動'が日常的に発生することがわかった。

実際のユースケースを整理する:

| 操作 | 例 | 家庭全体のお金 | 口座間移動 |
|---|---|---|---|
| 銀行→電子マネー チャージ | 銀行から PayPay に1万円 | 変わらない | ある |
| 電子マネーで支払い | コンビニで500円 | 減る | ない |
| 銀行→Institutional Card引落し | 月末に5万円引落し | 変わらない | ある |
| Institutional Cardで支払い | ネットで3千円購入 | 減る（予定） | ない |
| Main Performance Revenue振込 | 銀行に25万円入金 | 増える | ない |

**気づき**: チャージもInstitutional Card引落しも本質的には'振替（Transfer）'。電子マネーを使うユーザーにとっては日常的な操作。

#### まだ整理が必要な点

- 口座Current Status Balanceを追跡するとして、'どこまでの精度を求めるか'（円単位の正確さ vs おおよその把握）
- ユーザーが手動でCurrent Status Balanceを補正する手段は必要か（実Current Status BalanceとアプリのCurrent Status Balanceがズレた場合）
- 電子マネーのオートチャージのような'自動的に発生する振替'をどう扱うか
- Institutional Cardの'利用枠'と'引落し'は性質が異なる（利用時点では銀行Current Status Balanceは減らない）

#### 入力コストと継続性のトレードオフ

口座Current Status Balanceを正確に追跡しようとすると、ユーザーの入力負担が増える:

| 追跡レベル | 入力例（PayPayチャージ＋コンビニ購入） | 入力回数 |
|---|---|---|
| Outflowのみ記録 | 'コンビニ 500円' | 1回 |
| 口座指定あり | 'コンビニ 500円（PayPay）' | 1回 |
| 振替も記録 | '銀行→PayPay 1万円'＋'コンビニ 500円（PayPay）' | 2回 |

**懸念**: 振替の記録まで求めると入力回数が爆増し、面倒になって使わなくなる。Resource Management簿アプリの最大の失敗パターンは'正確さを追求しすぎて継続できない'こと。

これは DB設計の問題ではなく **プロダクトとしてどこに価値を置くか** の問題:

- **正確なCurrent Status Balance追跡に価値を置く場合** → 振替の入力は必須だが、自動化（銀行API連携等）で入力負担を軽減する方向
- **Outflowの把握・予算管理に価値を置く場合** → 口座Current Status Balanceの正確性は妥協し、'何にいくら使ったか'の記録に集中する
- **折衷案** → DB設計としては振替を表現できる構造にしておき、振替入力は任意（使いたい人だけ使う）にする

#### 判断を急がず保留すべき理由

- [Product Name] の MVP で本当に必要な価値は何か、という上位の問いに立ち返る必要がある
- DB構造は'振替を表現できる'設計にしておいて損はないが、UIとして振替入力を強制するかは別の判断
- **'データ構造の柔軟性'と'UI の入力コスト'は独立した問題**として分けて考える

#### 電子マネーだけCurrent Status Balance管理する案

銀行口座・Institutional CardのCurrent Status Balanceは追跡せず、電子マネー（PayPay, Suica等）のみCurrent Status Balanceを管理する方向を検討。

**理由:**
- 電子マネーはプリペイド型なので'あといくら使えるか'が明確に存在し、ユーザーが知りたい情報
- 銀行口座は外部要因（Main Performance Revenue、公共料金等）が多く、アプリで正確に追跡するのは入力コストに見合わない
- Institutional Cardは後払いなのでCurrent Status Balanceの概念が合わない

**実現方法:**
- `e_money_histories`（電子マネー履歴）テーブルを新設し、チャージ・支払いを ±のレコードで記録
- Current Status Balance = `Σ(e_money_histories.value)`

#### 二重計上問題と解決

チャージを `transactions`（Outflow）にも記録すると、支払い時と合わせて二重計上が発生する。

```
悪い例:
  チャージ1万円 → transactions: Outflow10,000 + e_money: +10,000
  PayPay支払い  → transactions: Outflow500   + e_money: -500
  Outflow合計 = 10,500円（実際は10,000円しか使っていない）
```

**結論: チャージはOutflowとして記録しない**

| 操作 | transactions | e_money_histories |
|---|---|---|
| チャージ1万円 | 記録しない | +10,000（種別: charge） |
| PayPay支払い500円 | Outflow500円 | -500（種別: payment） |

- Outflow計算: `Σ(transactions)` のみで正しい値。除外ロジック不要
- 電子マネーCurrent Status Balance: `Σ(e_money_histories)` で正しい値
- 'チャージはお金の置き場所が変わっただけ。使ったのは支払い時'という整理

#### 論点1 の方針まとめ（暫定）

- **口座（銀行）Current Status Balance**: 追跡しない。`accounts.initial_balance` は不要になる可能性
- **Institutional Card**: 既存設計（決済日ベースのOutflow記録）のまま
- **電子マネー**: `e_money_histories` テーブルでCurrent Status Balanceを管理。チャージはOutflowに含めない
- **振替**: 銀行→電子マネーのチャージのみ。`e_money_histories` で表現するため、`transactions` の振替設計は不要になる

### 残りの検討事項

- `e_money_histories` と `transactions` の紐付け方法（電子マネー支払い時に両方にレコードが作られる関係をどう表現するか）
- `accounts` テーブルで電子マネーをどう扱うか（`account_type: e_money` は維持？ 別テーブル化？）
- `initial_balance` の扱い（電子マネー以外では不要なら削除検討）

#### accounts テーブルの再設計 → payment_methods への転換

`accounts` テーブルは'銀行口座''Institutional Card''電子マネー''現金'を1テーブルで管理しているが、これらは性質が全く異なる:

| 種別 | 性質 | 固有の情報 |
|---|---|---|
| Institutional Card | 後払い。Settlement Date・引落し日がある | Settlement Date、引落し日 |
| 電子マネー | プリペイド。Current Status Balanceがある | Current Status Balance（履歴テーブルで管理） |
| 現金 | そのまま | なし |
| 銀行口座 | Current Status Balance追跡しない | なし（将来拡張時に追加可能） |

**提案: `accounts` → `payment_methods` に転換し、種別ごとの固有テーブルを紐付ける**

```
payment_methods（共通マスター: 名前、種別、色等）
  ├── credit_cards（Institutional Card固有: Settlement Date、引落し日等）
  └── e_money_accounts（電子マネー固有: e_money_histories でCurrent Status Balance管理）
      現金・銀行口座 → 固有テーブル不要
```

**メリット:**
- 各支払い方法の性質に合ったデータ構造を持てる
- `initial_balance` のような一部の種別にしか意味のないカラムが消える
- `transactions.account_id` → `transactions.payment_method_id` に変わるだけで、既存設計への影響は小さい
- テーブル名が実態（'支払い方法'）と一致し、設計の意図が明確になる

**影響範囲:**
- `accounts` → `payment_methods` にリネーム + 構造変更
- `credit_cards` テーブル新設
- `e_money_accounts` テーブル新設
- `e_money_histories` テーブル新設
- `transactions.account_id` → `transactions.payment_method_id`
- `fixed_costs.account_id` → `fixed_costs.payment_method_id`
- ER図の更新

（論点1の検討を継続。次は論点2以降へ進む）

---

## 論点2：transaction_type の所在

### 背景

`transactions.value` は'符号なし'で、Inflow/Outflowの判定は `categories.transaction_type` に依存している。

### 問題点

1. Current Status Balance計算のたびに `categories` を JOIN する必要がある（パフォーマンス）
2. カテゴリの `transaction_type` を後から変更すると、過去の transactions の意味が変わる（データ整合性）
3. 'Consumable Resource Costカテゴリだが今回は返金（inflow）'のような例外に対応できない

### 選択肢

- **A. transactions に transaction_type を追加**（非正規化）: 記録時点の収支方向を確定させる。集計が単純化。
- **B. value に符号を持たせる**: inflow=正、outflow=負。transaction_type カラム自体が不要に。
- **C. 現状維持**: categories に依存。例外ケースは運用で回避。

### 議論ログ

#### C案は却下

categories の transaction_type に依存する設計は、カテゴリ変更時にデータの意味が変わるリスクがある。却下。

#### A案 vs B案の比較

| 観点 | A: transaction_type 追加 | B: value に符号 |
|---|---|---|
| カラム数 | +1（enum） | 変更なし |
| 集計クエリ | `WHERE type = 'outflow'` → `SUM(value)` | `SUM(value)` だけで完結 |
| 入力時の整合性 | type と value の矛盾リスクあり | 符号が意味を持つので矛盾しない |
| 可読性 | enum で明示的 | 符号で十分に判別可能 |

A案のメリットはほぼなく、むしろ'type と value の整合性チェック'という余計なバリデーションが増える。

#### 結論: B案を採用

- `transactions.value` を符号付き整数とする（inflow=正、outflow=負）
- `categories.transaction_type` はカテゴリの分類表示用として残す（UI上で'Inflowカテゴリ''Outflowカテゴリ'を分けて表示する用途）
- 集計は `SUM(value)` のみで完結し、JOIN やフィルタが不要

---

## 論点3：fixed_costs に member_id がない

### 背景

`fixed_costs` から自動生成される `transactions` には `member_id`（誰のOutflowか）が必須だが、`fixed_costs` にはその情報がない。

### 問題

自動生成ジョブが'この固定費は誰のOutflowとして記録するか'を決定できない。

### 議論ログ

#### '誰のOutflowか'と'何のためのOutflowか'は独立した2軸

| Outflow | 誰が（Outflow者 = member_id） | 何のため（帰属） |
|---|---|---|
| Operational Fixed Cost | お父さん | Organization Group |
| お父さんの携帯 | お父さん | 個人 |
| 塾代 | お母さん | 子供 |
| コンビニ | お母さん | 個人 |

- **member_id（誰が）**: 既に transactions の設計にある
- **帰属（何のため）**: Organization Group/子供/個人 等の分類。これをどこに持たせるか？

#### 検討した選択肢

- **categories に帰属を持たせる**: カテゴリに縛られてガチガチになる。'Consumable Resource Cost'がOrganization Groupにも個人にもなりうるので不適切
- **種別マスター + グループメンバー管理**: 中間テーブルが増え、複雑度が高い
- **transactions に任意Activity Itemとして持たせる**: シンプル。NULL許容で、分類したい人だけ使う

#### 結論: transactions に帰属（outflow_scope）を任意Activity Itemで追加

- `transactions.outflow_scope` (enum, NULL許容): `organization`（Organization Group）, `child`（子供）, `personal`（個人）等
- NULL = 未分類（分類しなくてもOutflowとして記録・集計は正常に機能する）
- 入力コストを増やさず、見える化したい人だけ活用できる

#### fixed_costs への適用

- `fixed_costs` にも同様に `member_id`（NULL許容）と `outflow_scope`（NULL許容）を追加
- 自動生成される transactions にこれらの値を引き継ぐ

---

## 論点4：fixed_costs に transaction_type がない

### 背景

`fixed_costs` で生成されるのがInflow（Main Performance Revenue等）なのかOutflow（サブスク等）なのかを判定する手段がない。

### 問題

論点2と同根。`category_id` から辿る設計だと、カテゴリ変更時に固定費の意味が変わる。

### 結論: 論点2のB案採用により自動解決

`fixed_costs.value` も符号付き整数とする。Main Performance Revenue = +250,000、Netflix = -1,500 で表現でき、別途 `transaction_type` カラムは不要。

---

## 論点5：workspace_members のインデックス方針

### 背景

`[workspace_id, user_id]` を Unique にするか Non-unique にするかが'要検討'のまま。`user_id` が NULL（非ログインメンバー: 子供・ペット等）の場合の扱いが論点。

### 問題

PostgreSQL では NULL は UNIQUE 制約の対象外。通常の UNIQUE INDEX だと `user_id = NULL` のレコードが同一ワークスペースに複数存在できてしまう（これ自体は意図した動作だが、明示的に設計すべき）。

### 結論: Partial Unique Index を採用

- `user_id IS NOT NULL` の行のみに Unique Index を設定
- '同じユーザーが同じワークスペースに2回所属'を防ぎつつ、NULL メンバー（子供・ペット等）は複数許容
- PostgreSQL の Partial Index 機能で `CREATE UNIQUE INDEX ... WHERE user_id IS NOT NULL` として実現

---

## 論点6：initial_balance の通貨単位と必要性

### 背景

`accounts.initial_balance` の備考に'単位: 円/Cents'と両方記載されており曖昧。また、論点1で `accounts` → `payment_methods` への転換と、銀行口座のCurrent Status Balanceを追跡しない方針が決まった。

### 状況の変化

- 銀行口座のCurrent Status Balance: 追跡しない → `initial_balance` 不要
- Institutional Card: Current Status Balanceの概念がない → `initial_balance` 不要
- 電子マネー: `e_money_histories` の合計でCurrent Status Balanceを計算 → `initial_balance` 不要
- 現金: Current Status Balance追跡しない → `initial_balance` 不要

アプリ利用開始前の電子マネーCurrent Status Balanceは、初回に'チャージ'として `e_money_histories` に1件登録すれば済む。

### 結論: initial_balance を削除

- `payment_methods` テーブルから `initial_balance` カラムを削除
- 通貨単位の問題も同時に解消（残るのは `transactions.value` と `fixed_costs.value` のみ。単位は'円'で統一）

---

## 論点7：repeat_day の表現ルール

### 背景

`fixed_costs.repeat_day` の備考に'末日は -1 等で表現検討'とあり、ルールが未確定。また `repeat_interval` が `weekly` / `monthly` / `yearly` で `repeat_day` の意味が変わる。

### 問題

1つのカラムで曜日（weekly）、日（monthly）、月日（yearly）を表現しきれない。

### 議論ログ

#### そもそも repeat_interval は必要か？

Resource Managementの固定費を繰り返し頻度で分類すると:

- **月単位**: Operational Fixed Cost、サブスク、携帯代、保険、ローン → ほぼ全部これ
- **年単位**: 年払い保険、NHK年払い → 回数が少なくスポット的
- **週単位**: 該当するものが思い浮かばない

weekly / yearly は都度 `transactions` に手動登録すれば十分。`fixed_costs` は **月次の定期Outflowのみに特化** してよい。

#### ローン・Installment Allocationの考慮

`fixed_costs` に `end_date` が既にあるため、ローンやInstallment Allocationの'いつまで'は表現できる。

```
例: 車ローン 毎月27日、3万円、36回払い
  value: -30,000
  repeat_day: 27
  start_date: 2026-01-27
  end_date: 2029-01-27
```

総額・残債をDBに持つ必要はない。'毎月いくら、いつまで（あと何回）'がわかれば十分で、残額は計算で出せる。

#### 結論

- `repeat_interval` カラムを削除。`fixed_costs` は月次固定で、`repeat_day`（毎月X日）のみ保持
- `repeat_day` のルール: 1〜28 の整数。末日は 0 等の規約値で表現（29〜31日は月によって存在しないため、28日までを推奨）
- `end_date`（NULL許容）でローン・Installment Allocationの終了を表現。NULL = 無期限の定期Outflow

---

## 論点8：論理削除の方針

### 背景

どのテーブルにも `deleted_at` や `active` フラグがない。マスタデータ（payment_methods, categories, fixed_costs）を削除した場合、関連する transactions の FK 参照が壊れる。

### 結論: 論理削除（archived_at）を採用

- マスタ系テーブル（`payment_methods`, `categories`, `fixed_costs`）に `archived_at` (datetime, NULL許容) を追加
- NULL = 有効、値あり = アーカイブ済み（非表示だが過去データからは参照可能）
- 新規登録時の選択肢からはアーカイブ済みレコードを除外
- 物理削除は行わない（過去の transactions が参照するFK整合性を維持するため）

---

## 論点9：fixed_costs → transactions の追跡（fixed_cost_id）

### 背景

`fixed_costs` から自動生成された `transactions` がどの固定費マスターから生まれたか追跡する手段がない。

### 議論ログ

#### fixed_costs と transactions の関係は 1対多

`fixed_costs` は'毎月X日にY円'のテンプレート（種）。ここから毎月1件ずつ `transactions` が自動生成される。

```
fixed_costs（テンプレート）      transactions（実データ）
  Netflix -1,490円 毎月15日  ──→  2026-01-15 -1,490円
                              ──→  2026-02-15 -1,490円
                              ──→  2026-03-15 -1,490円
                                  （毎月増えていく）
```

#### fixed_costs 側に transaction_id を持たせる案は不適切

1つの `fixed_costs` に対して複数の `transactions` が紐づくため、`fixed_costs.transaction_id`（単一FK）では表現できない。紐付けは'多'側に持たせるのがRDBの定石。

#### 結論: transactions に fixed_cost_id を追加

- `transactions.fixed_cost_id` (FK → fixed_costs.id, NULL許容)
- NULL = 手動登録のOutflow、値あり = 固定費から自動生成された予定
- 固定費の削除/アーカイブ時に、関連する将来の予定（`status: estimate`）を一括操作可能
- 固定費のValue変更時に、未来の予定を一括更新可能

---

## 追加論点：fixed_costs テーブルの必要性

### 背景

論点3・4・7・9で fixed_costs に対する修正が多数発生している。そもそも fixed_costs テーブルは必要か？

### fixed_costs の役割の再整理

- **やっていること**: 毎月の予定 transactions を自動生成するためのテンプレート
- **実装コスト**: テーブル定義 + 自動生成ジョブ + 生成タイミング管理（`last_generated_at`）

### 代替手段: UI の一括登録機能

画面要求として'日付を複数指定して同じValueのOutflowレコードを一括登録する機能'が既に存在する。これを使えば:

- 'Netflix 12ヶ月分'→ 日付を12個指定して transactions に一括登録
- '車ローン 36回'→ 日付を36個指定して transactions に一括登録
- 結果はすべて普通の `transactions`（`status: estimate`）レコード

### 結論: fixed_costs テーブルを廃止

- テンプレートとしての `fixed_costs` は不要。UI側の一括登録機能で代替
- テーブルが1つ減り、自動生成ジョブも不要になる
- 論点3（member_id）、論点4（transaction_type）、論点7（repeat_day）、論点9（fixed_cost_id）が全て不要に

**影響:**
- `fixed_costs` テーブル削除
- `transactions.fixed_cost_id` 追加も不要に
- ER図から `fixed_costs` 関連を削除
- 要求要件に'一括登録機能'を明記

---

---

## 論点10：開始Current Status Balanceの保持方法

### 背景

着地予想の計算に'開始Current Status Balance'が必要だが、`accounts.initial_balance` を削除し、`workspaces` にも初期Current Status Balanceカラムがない。

### 結論: transactions で登録

- 初めてシステムを開始する際（transactions に1レコードもない場合）、画面で'現在のCurrent Status Balanceを入力してください'と表示
- 入力額を `transactions` に `category: adjustment, status: actual, value: +入力額` として1件登録
- `workspaces` へのカラム追加は不要
- 運用中のCurrent Status Balanceズレも同じ'Current Status Balance調整'カテゴリで吸収でき、初期登録と補正が同じ仕組みで統一される
- 着地予想 = `Σ(全 transactions.value)` のみで完結。初期Current Status Balanceも実績も予定もすべて含まれる

---

## 論点11：シフト管理テーブルの MVP スコープ

### 背景

要件定義セクション3.2に'シフト管理とInflow予測（Revenue Projection）'が MVP 機能として記載されている。`work_contracts`（勤務条件マスタ）, `shifts`（シフト入力）等のテーブルが必要だが、tables.md に定義がない。

### 結論: MVP に含める

シフト→Inflowの自動計算は MVP で実装する。`work_contracts`, `shifts` テーブルの定義を tables.md に追加する。

---

## 論点12：アクティビティログテーブルの MVP スコープ

### 背景

要件定義セクション3.3に'ワークスペース・アクティビティログ'が記載され、GoodJob によるバックグラウンド生成が明記されている。しかし tables.md に `activity_logs` テーブルの定義がない。

### 結論: MVP に含める

共有ワークスペースで'管理者以外が勝手にInflowを変更した場合にマイナス検知が遅れる'リスクを防ぐため必須。
`activity_logs` テーブルの定義を tables.md に追加する。

---

## 論点13：親子構造（Installment Allocation）の集計ルール

### 背景

`transactions.parent_id` による自己参照でInstallment Allocationを表現する設計だが、実装時に以下が曖昧。

### 問題点

1. **親レコードの value**: 総額を入れるか 0 にするか。総額を入れると子の合計と二重計上
2. **親レコードの settlement_date**: Transaction Date？ 子と同じ？
3. **着地予想の集計**: 親を含めると二重、除外すると'この購入全体でいくらだったか'が見えない

### 議論ログ

#### 自己参照ではなくグルーピングテーブルで解決

自己参照（parent_id）は集計時の除外ルールが複雑になる。代わりに **グルーピング専用テーブル** を用意し、transactions と紐付ける。

```
transaction_groups (グルーピング専用)
  id
  workspace_id
  name          ← "iPhone Installment Allocation" 等
  total_value  ← 総額（表示用。集計には使わない）

transactions
  transaction_group_id (FK, NULL許容)
  ※ parent_id は削除
```

#### メリット

- transactions の自己参照がなくなり、集計が単純な `SUM(value)` のまま（二重計上の心配がない）
- グループに属する全 transactions が対等。親子の上下関係や集計除外ルールが不要
- ドリルダウン: `transaction_group_id` で絞れば'この買い物の引落し一覧'が取れる
- `total_value` は表示用と割り切る（子との不整合リスクは許容）

#### 結論

- `transaction_groups` テーブルを新設
- `transactions.parent_id` を削除し、`transactions.transaction_group_id`（FK, NULL許容）に置換
- 集計ロジックへの影響なし（`SUM(value)` がそのまま正しい値を返す）

#### 編集時の運用ルール

グループに紐づくInstallment Allocationの内容（Value・回数・日付等）を変更する場合:

1. `WHERE transaction_group_id = ? AND status = 'estimate'` のレコードを全削除
2. 新しい条件で `estimate` レコードを再作成
3. 既に `status: actual`（確定済み）のレコードはそのまま残る

- 差分更新ではなく'削除→再作成'にすることで、部分更新の複雑さを排除
- 確定済みレコードは保護されるため、過去の実績が消えることはない

#### 個別編集の方針

- グループに属するレコード → **個別編集は不可。編集はグループ単位のみ**
- グループに属さない通常のレコード → **個別編集可能**
- 個別レコードの詳細画面では、グループに属している場合'このレコードはグループ○○に属しています。編集はグループ画面から行ってください'等の注意文言を表示
- ルールが1つだけでユーザーが迷わない。'継続性の優先（入力コスト最小化）'のコア思想に合致

---

## 論点14：e_money 同時作成の整合性保証

### 背景

電子マネーでの支払い時に `transactions` と `e_money_histories` の2レコードを同時作成する必要がある。片方だけ作成されるリスク。

### 結論

Service層で `ActiveRecord::Base.transaction` で括る。backend-guidelines の Service Object 規約どおり。テーブル構造への影響なし。

---

## 論点15：返金・キャンセルの扱い

### 背景

'Consumable Resource Cost（outflow カテゴリ）'で返金を記録したい場合、value を正にするとカテゴリの transaction_type と矛盾する。

### 議論ログ

#### 返金は新規レコードではなくキャンセル処理で対応

- 返金 = そのOutflowが'なかったこと'になる → 新たに正の value を立てるのではなく、元のレコードをキャンセルする
- transaction_type と符号の矛盾が発生しない
- キャンセル履歴を残すため、`transactions` に `cancelled_at` を追加し、キャンセル理由は別テーブルに記録

### 結論

- `transactions` に `cancelled_at` (datetime, NULL許容) を追加。NULL=有効、値あり=キャンセル済み
- `transaction_cancellations` テーブルを新設し、キャンセル理由を記録
- `status`（estimate / actual）とキャンセルは独立した概念。予定のキャンセルも実績のキャンセルもありうる
- 着地予想の集計: `WHERE cancelled_at IS NULL` で除外
- `categories.transaction_type` は UI 表示用のまま。value の符号を制約しない（矛盾が発生するケース自体がなくなる）

---

## 論点16：closing_day / settlement_day の末日表現

### 背景

Institutional Cardで'毎月末日締め'のカード（楽天カード等）が多いが、範囲が1〜28では表現できない。

### 結論: 1〜31、31 = 末日

- 範囲: 1〜31
- 31 = 末日（2月なら28日、4月なら30日）
- 29, 30 を指定した場合も、該当日が存在しない月は末日に丸める
- 丸め処理は決済日計算の Service / Value Object に1箇所で閉じ込める

---

## 論点17：e_money_accounts テーブルの必要性

### 背景

`e_money_accounts` は `payment_method_id` と `created_at` / `updated_at` しかなく、実質的に空テーブル。

### 議論ログ

#### 当初の結論: 削除（撤回）

`payment_methods` で'誰の電子マネーか'を表現できると判断したが、再検討で問題が発覚。

#### payment_methods にメンバー紐付けを持たせるのはマスタとしておかしい

- `payment_methods` は'PayPay''楽天カード'等の支払い手段の定義（マスター）
- '誰の'は別の関心事。お父さんもお母さんも同じ PayPay を使うが、チャージCurrent Status Balanceは別々
- マスターにメンバー紐付けを持たせると、同じ支払い方法が人数分レコードになり、マスターの意味がなくなる

#### 結論: e_money_accounts を残し member_id を追加

```
payment_methods: PayPay（マスター、1件）
  └── e_money_accounts: お父さんのPayPay（member_id + payment_method_id）
        └── e_money_histories: チャージ・利用履歴
  └── e_money_accounts: お母さんのPayPay（member_id + payment_method_id）
        └── e_money_histories: チャージ・利用履歴
```

- `e_money_accounts` に `member_id` (FK → workspace_members.id) を追加
- メンバー × 支払い方法の組み合わせで電子マネーのCurrent Status Balance管理単位を構成
- `e_money_histories` は `e_money_account_id` で紐付け（変更なし）

---

## 論点18：要件定義のセクション番号重複

### 背景

要件定義.md のセクション3.3が'ワークスペース・アクティビティログ'と'着地予想（[Product Name] Projection）計算'で重複している。

### 結論

次回の要件定義更新時にセクション番号を修正する（着地予想を3.4に繰り下げ、以降を順次修正）。

---

## 未対応Activity Item（2026-04-04 時点）

セクション番号重複は既に解消済みのため、全論点の反映が完了。
