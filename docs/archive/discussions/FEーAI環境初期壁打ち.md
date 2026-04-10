---
status: resolved
---

# FE環境初期壁打ちログ

本ドキュメントは、プロジェクト'[Project Name] ([Product Name])'のフロントエンド設計（Next.js App Router）に関する議論を記録するものです。

> [!IMPORTANT]
>
> - 案・議論・決定のプロセスを可視化し、安易に決定だけを残さない。
> - Vue/Nuxt の開発体験を尊重しつつ、Next.js のベストプラクティス（Feature-based, Server Components 優先）を採用する。
> - 壁打ち段階では Skills を更新せず、合意後に指示があったときのみ反映する。
> - 本議論に基づき更新されるドキュメント： [要求定義](../../[FEATURE-ID]/要求定義.md) / [要件定義](../../[FEATURE-ID]/要件定義.md)

---

## 決定事項サマリー (Summary of Decisions)

プロジェクト全体のフロントエンド品質を維持するための **'普遍的な憲法'** です。

### 1. プロジェクト共通規約 (Universal Policies / Skills 候補)

| 状態 | # | 決定事項 | 方針 |
|:----:|---|----------|------|
| [x] | 1 | Feature-based Architecture | コンポーネント、Hooks、Types、Services 等はドメイン（Feature）内に閉じ込める |
| [x] | 2 | Server as Default | クライアントでデータ取得せず、サーバーでレンダリングを完結させる |
| [x] | 3 | Server First, Client as Leaves | Server Components をデフォルトとし、`'use client'` は最小の葉に限定 |
| [x] | 4 | Autonomous UI & Standard Utility | コンポーネントのスタイルはカプセル化し、グローバル副作用を排除 |
| [x] | 5 | URL as Single Source of Truth | フィルタやタブ等の状態は URL (SearchParams) で管理 |
| [x] | 6 | Schema-Driven Data Flow | データ検証と型定義は Schema（Zod）を起点とし、境界で厳密な型チェック |

### 2. 詳細設計 (Detailed Implementation Designs / Design Doc 参照)

具体的な実装手段やツール選定については [詳細設計書](../../../design/details/[FEATURE-ID]/FE_設計.md) を参照。

| 状態 | # | 決定事項 | 選定 |
|:----:|---|----------|------|
| [x] | 7 | UI基盤 | `shadcn/ui` (TailwindCSS) |
| [x] | 8 | フォーム | `React Hook Form` + `Zod` |
| [x] | 9 | モック | `MSW` |
| [x] | 10 | API 通信 | `aspida` (OpenAPI-based) |

---

## 2026-03-28 第1回：Vue から Next.js への移行とアーキテクチャの基礎

### 議題1：React/Next.js (App Router) のメンタルモデルの構築

Vue (Nuxt) と Next.js (App Router) の主な対応関係と、Next.js 特有の考え方を整理します。

- **対応表**:
  - `Nuxt Pages` → `Next.js app/` ディレクトリ (Routing)
  - `Props/Events` → `Props/Callbacks` (React はイベントではなく関数を Prop で渡す)
  - `onMounted / asyncData` → **Server Components** (最初からサーバーでデータを取得)
  - `Pinia / Vuex` → `Zustand` または `Context` (ただし App Router では可能な限り URL State や Server Components で解決するのが定石)

- **Next.js の黄金律**: **'可能な限り Client に JS を送らない（サーバーでやる）'**
  - `'use client'` はインタラクティブな要素（ボタン、フォーム、Hooks）に限定し、データのフェッチや SEO に関わる部分は Server Components で完結させる。

### 議題2：Feature-based アーキテクチャの導入

Vue/Nuxt では `components/` 配下に'アトミックデザイン'などでファイルを並べることが多いですが、Next.js では **'ドメイン（機能）'単位でファイルを束ねる** のが主流です。

- **ディレクトリ構造案**:
  - `src/app/` : ルーティング、レイアウト（Next.js 特有のファイルのみ）
  - `src/features/` : **ドメインごとの機能フォルダ** (例: `outflows`, `categories`, `users`)
    - `components/` : その機能専用の UI コンポーネント
    - `hooks/` : その機能専用の React Hooks (`useXxx`)
    - `services/` : API 通信、データ整形ロジック (バックエンドの Service Object に近い)
    - `types/` : その機能専用の型定義
  - `src/components/ui/` : ボタン、入力欄などの **'純粋な UI 部品'** (ドメイン知識なし)

**検討課題**:

- Vue 開発者として、この'機能単位でファイルを一箇所にまとめる'構成に違和感はないか。
- `components/ui` には `shadcn/ui` のような標準ツールをベースにするのが効率的だが検討の余地はあるか。

---

## 2026-03-28 第2回：フロントエンド実装の'実務規約（Constitution）'の策定

実務において AI がコードを汚しやすく、一貫性が失われやすい領域について'普遍的な憲法'を合意します。

### 論点1：コンポーネントの'境界線（Boundary）'の棲み分け

- **背景**: AI は便利だからといって何でもかんでもクライアントサイドに JS を送る実装を選びがち。これにより、Next.js の最大の強みである表示速度と SEO の恩恵が失われる。
- **決定事項（概念）**: **'Server First, Client as Leaves'**
  - **原則**: すべてのコンポーネントは **Server Components をデフォルト** とする。クライアント化（`'use client'`）は、ブラウザ専用の API や Hooks、イベントリスナが必要な'最小の葉（Leaf）'のみに限定する。
  - **目的**: フロントエンドに送る JavaScript バンドルサイズを理論上の最小値に保ち、AI が'サーバーでできること'を安易にクライアント側に持ち込むことを防ぐ。

### 論点2：スタイリングと UI コンポーネントの'自律性（Autonomy）'

- **背景**: AI にデザインを任せると、既存の CSS 定義との不整合や、グローバル副作用の懸念から、保守性が著しく低下する。
- **決定事項（概念）**: **'Autonomous UI & Standard Utility'**
  - **原則**: 各コンポーネントのスタイルはそのコンポーネント内で完結（カプセル化）させ、副作用を他のファイルに及ぼさないように実装する。
  - **アクセシビリティの基盤化**: コンポーネントの'見た目'と'ロジック（WAI-ARIA 等）'を分離し、検証済みの基盤を基に AI がデザインを肉付けできるようにする。具体的な実装手段（TailwindCSS + shadcn/ui）は [詳細設計書] を参照。
  - **目的**: AI が'既存のスタイルを壊す不安'なしに、独立してデザインを洗練させられる開発効率を担保する。

### 論点3：データフェッチと状態管理の'URL 優先'方針

- **背景**: AI はフィルタリングやページ内遷移の状態をコンポーネント内部のメモリ（useState 等）で管理したがる。しかし、これでは'結果の URL を共有できない''リロードで状態が消える'といった問題が起きる。
- **決定事項（概念）**: **'URL as Single Source of Truth'**
  - **原則**: フィルタ条件、ソート順、タブの選択状態など、ユーザーがリロード後も保持したい、あるいは他人に共有したい状態はすべて **URL（SearchParams）** に記録する。
  - **目的**: 状態の'永続化'と'共有性'を最大化するとともに、サーバーサイドで最新の状態を受け取ってデータフェッチを行うことで、クライアントサイドの同期ロジックを最小化する。

### 論点4：スキーマ駆動のデータ整合性（Schema-Driven Integrity）

- **背景**: '入力型''バリデーション''API 通信の型'がバラバラに管理されると、AI は必ず不整合を生み出し、実行時に型エラーや通信エラーを引き起こす。
- **決定事項（概念）**: **'Schema as Single Source of Truth for Data Flow'**
  - **原則**: すべてのフォームデータと外部通信データは、単一の **Schema（定義体）** を起点として構築する。'人間のさじ加減によるバリデーション'を排除し、データの境界で常に厳密な型チェックを行う。
  - **目的**: フロントエンドにおける `any` を根絶し、バックエンド（API 契約）との完全な同期を AI に強制する。具体的な実装手段（React Hook Form + Zod）は [詳細設計書] を参照。

---

### 【今回合意が必要なActivity Item】

- 上記の'論点 1〜4'の方向性に異論はないか（特に TailwindCSS や URL State 優先への抵抗感など）。
- これらについて、バックエンドの議論と同様に'AIが迷いがちな具体例'と'美しい正解'を深掘りしていく進め方でよいか。

---

### 【議論の次のステップ】

- スタイリング手法の選定（Vanilla CSS vs TailwindCSS vs CSS Modules）。
- フォーム管理ライブラリの選定（React Hook Form + Zod）。
- Server Components でのデータフェッチと、MSW による開発・テストの繋ぎ込みイメージ。
