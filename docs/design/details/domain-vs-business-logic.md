# ドメインロジック vs ビジネスロジック 判定ガイド

本ドキュメントは、[Product Name] における'ドメインロジック'と'ビジネスロジック（アプリケーションロジック）'の区別基準と根拠を示す設計リファレンスです。

updated_at: 2026-04-08

---

## 1. 言葉の整理（まずここを揃える）

DDD の文脈では'ビジネスロジック'という言葉は曖昧に使われがちです。本プロジェクトでは以下の定義で統一します。

| 用語 | 定義 | 実装場所 |
|------|------|----------|
| **ドメインロジック** | ドメインオブジェクト単体の振る舞い・制約・計算。アプリが存在しなくても成立するルール | Model / Value Object |
| **アプリケーションロジック**（本書では'ビジネスロジック'と同義） | 複数ドメインオブジェクトを協調させてユースケースを実現する手順。このアプリ固有のワークフロー | UseCase |

> **一言で言うと**  
> ドメインロジック = 'Itemとはこういうものだ'というルール  
> ビジネスロジック = 'このアプリでItemをどう扱うか'という手順

---

## 2. 判定フロー

迷ったときはこの順で問いかける。

```
Q1. そのルールは'このオブジェクトが何者か'を定義しているか？
    ├─ YES → ドメインロジック（Model に書く）
    └─ NO  → Q2 へ

Q2. そのルールは'複数のオブジェクトをまたぐ'か？
    ├─ YES → Q3 へ
    └─ NO  → もう一度 Q1 を考える（単一オブジェクトの話なら大抵ドメイン）

Q3. 集計・レポート・検索が目的か？
    ├─ YES → Query（read 専用。Model の状態を変えない）
    └─ NO  → ビジネスロジック（UseCase に書く）
```

### 補助質問（判断に迷ったとき）

- **'Excel でこのデータを管理しても同じルールが成立するか？'**  
  → YES ならドメインロジック。アプリの存在に依存しないルール。

- **'このルールが変わったら Model のテストを書き直すか、UseCase のテストを書き直すか？'**  
  → Model テスト → ドメインロジック。UseCase テスト → ビジネスロジック。

- **'認可・認証が関係するか？'**  
  → 関係するならビジネスロジック。ドメインは'誰が操作するか'を知らない。

---

## 3. [Product Name] の具体例

### ドメインロジック（Model に実装）

| ルール | 根拠 |
|--------|------|
| `value` は常に正の値。収支の向きは `item_type` で区別する | Item の不変条件。どのアプリで管理しても同じ |
| `effective_date` は `item_date` + `payment_method` のSettlement Date・Due Dateから計算する | PaymentMethod の性質から導出される計算。アプリのワークフローに依存しない |
| `status` が `scheduled → settled` に変わるとき `estimated_value` に元のValueを保持する | Itemの状態遷移ルール。予実比較はItem自身の概念 |
| `cancelled_at` は `status` とは独立して存在する | キャンセルは別の状態軸。Itemの構造として定義されている |
| `e_money_history.value` は常に正。`history_type`（charge / usage）で種別を区別する | 電子マネー履歴の不変条件。Item と同じパターン |
| Institutional Cardの `effective_date` 計算（Settlement Date・支払月・Due Date） | PaymentMethod の種別に応じた計算ルール |

### ビジネスロジック（UseCase に実装）

| ルール | 根拠 |
|--------|------|
| Item作成時に `X-Project-Id` でノートブックへの所属を確認する | 認可チェック。ドメインは'誰が操作するか'を知らない |
| 一括登録で複数月分の Item を一度に生成する | '一括登録'というこのアプリのユースケース。ドメインではなく操作手順 |
| Installment Allocationで ItemGroup + 子 Item を生成する手順 | 複数 Aggregate をまたぐ生成ワークフロー |
| シフトの確定時にInflow Item を自動生成する | シフトと Item の協調。2 つのドメインをまたぐ |
| pending_check（過去日付の scheduled Item）の通知・表示 | 'チェック待ち'という概念はアプリの UX 要件。ドメインは過去かどうかを判断しない |

### Query（集計・検索）

| 処理 | 根拠 |
|------|------|
| 当月Current Status BalanceStatus Projection（current_month_balance_outlook）の計算 | 複数 Item をまたぐ集計。Model の状態を変えない read 専用 |
| 今月のStatus Projection（当月フロー）の集計 | 同上 |
| ダッシュボードのInflow合計・Outflow合計・差引の集計 | 集計クエリ。UseCase が呼んで結果を返すだけ |
| pending_check_count の集計 | 複数レコードを横断するカウント |

---

## 4. グレーゾーンと判断根拠

実際に迷いやすいケースと、このプロジェクトでの判断を示します。

### effective_date の計算はドメインか？ビジネスか？

**→ ドメインロジック（Model）**

`effective_date` は PaymentMethod の性質（Settlement Date・Due Date）から一意に導出される値です。  
'Institutional Cardで25日締め翌月10日払いなら effective_date はこうなる'は、このアプリがなくても成立するルールです。  
UseCase は'いつ計算するか（保存前）'を制御しますが、'どう計算するか'は Model の責務です。

### Status Projection計算はドメインか？Queryか？

**→ Query（read 専用集計）**

Status Projectionはこのプロジェクトのコア概念ですが、'複数 Item を集計してCurrent Status Balanceを算出する'処理は複数 Aggregate をまたぎます。  
単一 Model の責務ではなく、かつ Model の状態を変えない read 処理なので Query が適切です。  
ただし'Status Projection = 対象期間のItemをApp層で集計して算出'という定義はドメイン用語辞書に記載しており、概念自体はドメインに属します。

### 一括登録の'Installmentロジック'はどこか？

**→ UseCase（ビジネスロジック）**

'何ヶ月分生成するか''ItemGroup と子 Item をどう紐付けるか'は一括登録というユースケース固有の手順です。  
ただし'子 Item の effective_date をどう計算するか'は各 Item の PaymentMethod に依存するため Model の計算ロジックを呼び出します。  
UseCase が手順を持ち、Model が計算を持つ、という役割分担になります。

---

## 5. よくある間違い

### 間違い1：条件分岐が多いのでビジネスロジックだと思う

条件分岐の多さは判断基準ではありません。  
`effective_date` の計算は payment_method の種別で分岐しますが、単一オブジェクトの振る舞いなのでドメインロジックです。

### 間違い2：DB を触うからビジネスロジックだと思う

save / find は Repo の責務です。UseCase が Repo を呼ぶことで DB を触います。  
'何を保存するか（データの中身）'はドメイン、'保存するという操作'は Repo です。

### 間違い3：'重要な処理'＝ビジネスロジックだと思う

重要度は関係ありません。  
`estimated_value` の保持はItemの整合性にとって重要ですが、単一 Item の状態遷移ルールなのでドメインロジックです。

---

## 6. 層ごとの責務まとめ

```
Form
  ├── HTTP パラメータのバリデーション
  └── UseCase に渡す前の型変換・整形

UseCase
  ├── ユースケース手順のオーケストレーション
  ├── 認可チェック（project メンバー確認）
  ├── トランザクション境界
  └── 複数 Repo / Query の呼び出し

Repo
  ├── find / find_or_initialize_by
  └── save / destroy（Model の save を呼ぶ）

Query
  ├── 複数テーブルをまたぐ集計・検索
  └── Status Projection計算・ダッシュボード集計

Model（ドメインロジック）
  ├── 不変条件（value は正など）
  ├── 状態遷移ルール（scheduled → settled 時の estimated_value）
  └── 導出計算（effective_date）

Value Object
  └── 不変の値オブジェクト（Money、DateRange など）
```
