# Project Dashboardデザインシステム

## 概要

'[プロジェクト名]'の世界観を視覚的に表現する共通装飾ガイドライン。
テーマ機能（フォント・カラー）とは独立したレイヤーとして、全画面に適用する。

## 設計原則

- **Project Dashboardに書き込む体験**: ルーズリーフの罫線・付箋・クレヨンのマーキングで'Project Dashboardを開いている'感覚を演出する
- **情報の読みやすさ優先**: 装飾は背景・余白・ラベルに限定し、テキストや数値の可読性を損なわない
- **スマホファースト**: 小さい画面で装飾が邪魔にならないこと。PC限定の装飾は明示する
- **テーマカラーとの共存**: 装飾は形状・テクスチャで表現し、色はテーマ変数（CSS Custom Properties）から取得する

---

## 1. 背景: ルーズリーフ罫線パターン

### イメージ

大学ノートの薄い横罫線。コンテンツ領域の背景にうっすら表示し、'紙の上に書いている'感を演出する。

### 適用先

- メインコンテンツ領域の背景（カード・モーダルの外側の余白部分）
- カード内部には適用しない（情報と干渉するため）

### ワイヤーフレーム

```
┌─────────────────────────────────┐
│ ヘッダー                        │
├─────────────────────────────────┤
│─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│ ← 罫線（薄いグレー）
│  ┌──────────────────────┐      │
│  │ カード（白背景）      │      │ ← カード内部は罫線なし
│  └──────────────────────┘      │
│─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│
│─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│
│  ┌──────────────────────┐      │
│  │ カード（白背景）      │      │
│  └──────────────────────┘      │
│─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│
└─────────────────────────────────┘
```

### CSS実現方針

```css
.project-bg {
  background-color: var(--project-paper-color, #fefcf3); /* クリーム色ベース */
  background-image: repeating-linear-gradient(
    transparent,
    transparent 27px,
    var(--project-rule-color, #e5e7eb) 27px,
    var(--project-rule-color, #e5e7eb) 28px
  );
}
```

- 罫線の色はテーマの明度に応じて調整（ダークテーマでは `rgba(255,255,255,0.06)` 程度）
- 罫線間隔は 28px（テキスト行高と揃えると自然）
- `repeating-linear-gradient` は描画コストが低く、パフォーマンス問題なし

---

## 2. ラベル・バッジ: 付箋デザイン

### イメージ

小さな付箋（ポストイット）。色帯 + 微小な傾斜 + 軽いシャドウで'ペタッと貼った'感を出す。

### 適用先

| 用途 | 画面 | 例 |
|---|---|---|
| ItemLabel分類 | Item一覧、Item詳細 | 'Organization Group''子供''個人' |
| ステータス表示 | Item一覧、Item詳細 | '予定''済み' |
| カテゴリラベル | Item一覧、ダッシュボード | 'Consumable Resource Cost''住居' |
| チェック待ちバッジ | ダッシュボード | '3件' |
| カレンダー日付Activity Item | カレンダー画面 | 各日のValueサマリー |

### ワイヤーフレーム

```
通常ラベル（現在）          付箋ラベル（変更後）
┌──────┐                  ╭──────╮
│ Organization Group  │                 ╱│ Organization Group  │  ← 角に折り返し風シャドウ
└──────┘                  ╰──────╯
                           ↑ 微小な傾斜（1-2deg）+ ドロップシャドウ

ステータス付箋
 ╭────╮        ╭────╮
 │ 予定 │ 破線枠  │ 済み │ 実線枠 + 色付き背景
 ╰────╯        ╰────╯
```

### CSS実現方針

```css
/* 基本付箋スタイル */
.label {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 2px;
  box-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  transform: rotate(-1deg);
  font-size: 0.75rem;
}

/* Label分類（色はテーマ変数から） */
.label--organization { background: var(--label-organization-bg); }
.label--child     { background: var(--label-child-bg); }
.label--personal  { background: var(--label-personal-bg); }

/* ステータス */
.label--scheduled {
  border: 1px dashed var(--label-scheduled-border);
  background: transparent;
}
.label--settled {
  border: 1px solid var(--label-settled-border);
  background: var(--label-settled-bg);
}
```

### アクセシビリティ注意

- 背景色と文字色のコントラスト比 **4.5:1 以上**を維持
- 色だけでステータスを区別しない（破線 vs 実線の形状差を併用）
- `transform: rotate` は傾斜 **最大2度**（可読性を損なわない範囲）

---

## 3. セクションタイトル: クレヨン風下線装飾

### イメージ

セクションヘッダーの下にクレヨンで引いたような、少し太めで不均一なアンダーライン。
手書きの温かみを出しつつ、構造的な区切りとして機能する。

### 適用先

| 画面 | タイトル例 |
|---|---|
| ダッシュボード | '今月のStatus Projection''当月の収支サマリー''カテゴリ別Outflow' |
| Item一覧 | 'Item一覧' |
| 設定画面 | 'Project Dashboard情報''メンバー管理''勤務条件マスタ' |
| モーダル | 'Item登録''シフト登録' |

### ワイヤーフレーム

```
通常タイトル（現在）        クレヨン下線（変更後）

  今月のStatus Projection              今月のStatus Projection
  ─────────                 ━━━━━━━━━  ← 太め・不均一・テーマカラー
                             ↑ 高さ4-6px、角丸、少し透過
```

### CSS実現方針

```css
.crayon-underline {
  position: relative;
  display: inline-block;
}
.crayon-underline::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 100%;
  height: 5px;
  background: var(--crayon-line-color); /* テーマカラーから */
  border-radius: 3px 4px 2px 5px; /* 不均一な角丸でクレヨン感 */
  opacity: 0.6;
}
```

- `border-radius` の各角を微妙に変えることで手描き感を表現
- `opacity: 0.6` でクレヨンの半透明感を演出
- 色はテーマ変数から取得（各テーマで異なるクレヨン色）
- SVG のクレヨン線テクスチャを使う場合は、2-3パターンの SVG を用意して `background-image` で適用（base64 埋め込み推奨、各1KB程度）

### バリエーション

| バリエーション | 用途 | 太さ | 透明度 |
|---|---|---|---|
| 太線（メイン） | ページタイトル、主要セクション | 5-6px | 0.6 |
| 細線（サブ） | サブセクション、カード内ヘッダー | 3-4px | 0.4 |

---

## 4. カレンダー日付Activity Item: 付箋デザイン

### イメージ

カレンダーの各日付セル内に表示するItemValueサマリーを、小さな付箋として表現する。
'Project Dashboardのカレンダーに付箋を貼って予定を管理する'というメタファーの視覚化。

### ワイヤーフレーム（Mobile）

```
通常表示（現在）             付箋表示（変更後）

│  1   2    3    4   │    │  1    2    3    4   │
│     -5k       -80k │    │    ╭──╮      ╭──╮  │
│                    │    │    │-5k│      │-80k│ │
│                    │    │    ╰──╯      ╰──╯  │
│  5   6    7    8   │    │  5    6    7    8   │
│ -3k                │    │╭──╮                 │
│                    │    ││-3k│                │
│                    │    │╰──╯                 │
```

### ワイヤーフレーム（PC）

```
│ 1            │ 2            │ 3            │ 4            │
│              │ ╭──────────╮ │              │ ╭──────────╮ │
│              │ │食料品-5,000│ │              │ │Operational Fixed Cost-80,000│ │
│              │ ╰──────────╯ │              │ ╰──────────╯ │
│              │              │              │ ╭──────────╮ │
│              │              │              │ │通信-12,000│ │
│              │              │              │ ╰──────────╯ │
```

### 表示ルール

| 条件 | 表示 |
|---|---|
| Item1件 | 付箋1枚（Item Name省略 + Value） |
| Item2-3件 | 付箋を縦に重ねて表示（最大3枚） |
| Item4件以上 | 付箋2枚 + '+N件'の小さいラベル |
| Inflow | 青系の付箋色 |
| Outflow | 赤系（暖色系）の付箋色 |
| Item0件 | 付箋なし（空セル） |

### CSS実現方針

```css
/* カレンダー日付セル内の付箋 */
.calendar-label {
  display: block;
  padding: 1px 4px;
  margin: 1px 0;
  border-radius: 1px;
  box-shadow: 0.5px 0.5px 1px rgba(0, 0, 0, 0.08);
  font-size: 0.625rem; /* 10px */
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Inflow付箋 */
.calendar-label--inflow {
  background: var(--label-inflow-bg, #dbeafe);
  color: var(--label-inflow-text, #1e40af);
}

/* Outflow付箋 */
.calendar-label--outflow {
  background: var(--label-outflow-bg, #fee2e2);
  color: var(--label-outflow-text, #991b1b);
}
```

### スマホ対応

- スマホでは付箋内テキストをValueのみに省略（例: `-5k`）
- 付箋の傾斜（`rotate`）はスマホでは省略（セルが小さく可読性が下がるため）
- PC ではItem Name + Valueを表示（例: `食料品 -5,000`）
- セルサイズに収まらない場合は `text-overflow: ellipsis` で切り詰め

---

## 5. その他の装飾要素（推奨オプション）

以下は必須ではないが、Project Dashboardらしさをさらに強化したい場合に適用可能な要素。

### マスキングテープ風セパレーター

```
━━━━━━━━━━━━━━━━━━━━━━━  ← 半透明の帯（斜めストライプ）
```

- 主要セクション間の区切りに使用（全ての区切りには使わない）
- CSS: `height: 6px` + 斜めストライプの `background` + `opacity: 0.4`
- 適用先: ダッシュボードのセクション区切り

### チェック待ちマーカーハイライト

```
  4/1  食料品  Consumable Resource Cost  -¥5,000   ← 通常行
  4/3  Operational Fixed Cost    住居  -¥80,000  ← チェック待ち（下半分に蛍光マーカー）
       ═══════════════════
```

- チェック待ち（scheduled + effective_date < today）の行に蛍光ペン風ハイライト
- CSS: `background: linear-gradient(transparent 60%, rgba(255,200,0,0.25) 60%)`
- '確認が必要'という注意喚起として機能的にも有用

### リング穴装飾（PC版のみ）

- PC版モーダルの左端にリング穴を3-4個配置し'ノートのページ'感を演出
- スマホでは非表示（`hidden lg:block`）
- CSS: `::before` 疑似要素で `border-radius: 50%` の円を等間隔配置

---

## CSS Custom Properties（テーマ連携）

装飾の色はテーマから取得し、テーマ切り替え時に自動追従する。

```css
:root {
  /* 罫線 */
  --project-paper-color: #fefcf3;
  --project-rule-color: #e5e7eb;

  /* クレヨン下線 */
  --crayon-line-color: var(--theme-primary, #6b7280);

  /* 付箋共通 */
  --label-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);

  /* 付箋（Label分類） */
  --label-organization-bg: #fef3c7;
  --label-child-bg: #dbeafe;
  --label-personal-bg: #fce7f3;

  /* 付箋（ステータス） */
  --label-scheduled-border: #9ca3af;
  --label-settled-border: #059669;
  --label-settled-bg: #d1fae5;

  /* 付箋（収支） */
  --label-inflow-bg: #dbeafe;
  --label-inflow-text: #1e40af;
  --label-outflow-bg: #fee2e2;
  --label-outflow-text: #991b1b;
}
```

ダークテーマ時は各テーマ定義で上書きする。

---

## 適用ルールまとめ

| 装飾 | 必須/任意 | 適用範囲 | スマホ | PC |
|---|---|---|---|---|
| 罫線パターン背景 | 必須 | 全画面のコンテンツ背景 | ○ | ○ |
| 付箋ラベル | 必須 | Label分類・ステータス・カテゴリ | ○ | ○ |
| クレヨン下線 | 必須 | セクションタイトル | ○ | ○ |
| カレンダー付箋 | 必須 | カレンダー日付セル | ○（Valueのみ） | ○（Item Name+Value） |
| マステ風セパレーター | 任意 | ダッシュボードのセクション区切り | ○ | ○ |
| マーカーハイライト | 任意 | チェック待ち行 | ○ | ○ |
| リング穴装飾 | 任意 | モーダル左端 | ✕ | ○ |
