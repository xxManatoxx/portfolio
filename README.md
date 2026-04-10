# [Project Name] ([Product Name])

次世代Resource Management予実管理プラットフォーム。'事後の記録'ではなく'事前の計画（見積）'と'確実な実績確定'を軸に、月末の着地Current Status Balanceを 1 円単位で正確に予測・管理するキャッシュフロー管理システム。

## 1. プロダクトビジョン

- **[Product Name] (着陸)**: 月末のResource Managementを赤字にせず、目標額を残して無事に着陸させる。
- **Precision (精度)**: 自動推論に頼らず、ユーザーの明示的な操作によって 100% の正確性を担保する。
- **Projection (予測)**: 実績と未確定見積を合算し、未来のCurrent Status Balanceをリアルタイムに可視化する。

## 2. 開発哲学：AI との共創 (Agentic Development)

本プロジェクトは、人間と AI が最高品質のコードを共創するための **'自己記述的な開発基盤 (Self-Documenting Agentic Architecture)'** を採用しています。

- **実装が語る正解 (Implementation as the Living Truth)**: 一目見れば'次にどう実装すべきか'が必然的に導き出されるクリーンなコードを最優先します。
- **推論を加速させる最小の規律**: スキーマ（OpenAPI）や Skills による'ガードレール'を先行定義し、AI の品質をコントロールする体制を構築しています。
- **PM 主導の意思決定プロセス**: 技術的なトレードオフをビジネス・コスト・UX の観点から評価し、戦略的に'引き算'を行うことで MVP の純度を高めています。

## 3. AI との開発の進め方

本プロジェクトでは、壁打ち・設計・実装・レビューの全工程で AI エージェント（[一覧](/.claude/agents/README.md)）を活用しています。

```
壁打ち（brainstormer + パネル） → 設計（designer 系） → 実装（implementer） → レビュー（reviewer）
```

具体的な使い方・コマンド例は **[AI との開発ガイド](docs/ai-development-guide.md)** を参照してください。

## 4. 技術スタック

| レイヤー | 技術 |
|---------|------|
| Backend API | Ruby on Rails (API モード) — Form/Service/Value/Query Object による責務分離 |
| Frontend UI | Next.js (App Router) — Feature-based, Server Components First, URL as State, next-intl (i18n) |
| API Contract | Zod → OpenAPI → Orval（型・クライアント・MSW モック自動生成） |
| Infra | Google Cloud (Cloud Run, Cloud SQL, Secret Manager, Cloud Storage) |
| Auth | Firebase Authentication |
| Testing | RSpec + Committee（BE）、Vitest + RTL（FE 単体）、Playwright（FE E2E）、Storybook |
| Node.js | 24.x (LTS) |

## 5. ディレクトリ構成

```text
[project-name]/
├── .claude/                    # AI 共創基盤 (Claude Code)
│   ├── agents/                 #   設計・実装・レビュー・壁打ち等のエージェント定義
│   └── skills/                 #   コーディング規約・ガイドライン
├── packages/
│   └── api-contract/           # API 定義の Single Source of Truth
│       ├── schemas/            #   Zod スキーマ
│       ├── paths/              #   エンドポイント定義
│       ├── enums/              #   Enum 定義
│       ├── generated/          #   Orval 生成物（型・TanStack Query フック・MSW モック）
│       └── openapi.json        #   生成された OpenAPI 仕様
├── docs/                       # ドキュメント体系
│   ├── adr/                    #   アーキテクチャ意思決定記録 (ADR)
│   ├── requirements/           #   要求・要件定義、議論ログ
│   │   ├── [FEATURE-ID]/           #     要求定義・要件定義
│   │   └── logs/               #     壁打ちログ（設計レビュー、要求要件、AI環境構築）
│   └── design/                 #   設計ドキュメント
│       ├── screens/[FEATURE-ID]/   #     画面設計（22画面 + overview）
│       ├── db/[FEATURE-ID]/        #     DB設計（15テーブル）
│       ├── details/[FEATURE-ID]/   #     詳細設計（BE Spec・FE・UI・認証認可）
│       ├── components/         #     共通コンポーネント設計
│       └── llm/                #     LLM/エージェント設計
├── tasks/                      # タスク管理
│   ├── TODO.md                 #   現在のタスク
│   └── archive/                #   完了済みタスク
├── backend/                    # Ruby on Rails API
│   ├── app/                    #   controllers/models/services 等
│   └── spec/                   #   RSpec
├── web/                        # Next.js App Router
│   ├── messages/               #   i18n メッセージファイル
│   │   ├── ja/                 #     日本語（デフォルト）
│   │   └── en/                 #     英語
│   └── src/
│       ├── i18n/               #   i18n 設定（config, routing, navigation）
│       ├── app/[locale]/       #   Routing / Layout
│       │   ├── (private)/      #     認証必須ページ（ガード + AppShell を layout.tsx で適用）
│       │   └── (public)/       #     非認証ページ（ログイン・開発用プレビュー等）
│       ├── features/           #   ドメインごとの機能モジュール
│       ├── components/         #   UI 部品 (shadcn/ui) / Providers
│       ├── mocks/              #   MSW セットアップ
│       └── lib/                #   ユーティリティ
├── infra/                      # インフラ設定
├── docker-compose.yml          # 開発環境コンテナ定義
├── backend/docker-compose.test.yml  # BE テスト専用環境（独立ポート・使い捨てDB）
├── Makefile                    # 開発コマンド集
└── package.json                # npm workspaces ルート
```

## 6. API 定義のパイプライン

```text
packages/api-contract/schemas/*.ts   (Zod スキーマ)
  │
  ├─ generate.ts ─→ openapi.json    (BE: Committee / Swagger UI 用)
  │
  └─ Orval ─→ generated/
                ├── types/           (TypeScript 型定義)
                ├── client.ts        (TanStack Query フック + fetch クライアント)
                └── client.msw.ts   (MSW モックハンドラー)
```

- **FE**: `@portfolio/api-contract` から型・フック・モックを import
- **BE**: `openapi.json` を Committee で参照し、Request Spec でスキーマ検証
- **スキーマ変更時**: `make api-gen` で全て再生成

## 7. 国際化 (i18n)

**next-intl** (`^4.x`) による多言語対応。対応言語は日本語（デフォルト）と英語。

### ルーティング

- パスプレフィックス方式: `/ja/items`, `/en/items`
- デフォルトロケール（ja）はプレフィックス省略: `/items` = `/ja/items`
- Middleware が Accept-Language / Cookie に基づきリダイレクト

### メッセージファイル構成

```text
web/messages/
├── ja/
│   ├── common.json        # 共通（ナビ、ボタン、エラー）
│   ├── dashboard.json     # ホーム画面
│   ├── items.json       # Item関連
│   └── settings.json      # 設定画面
└── en/
    ├── common.json
    ├── dashboard.json
    ├── items.json
    └── settings.json
```

### i18n 設定ファイル

| ファイル | 用途 |
|---------|------|
| `web/src/i18n/config.ts` | ロケール定数・型定義 |
| `web/src/i18n/routing.ts` | ルーティング設定（`localePrefix: "as-needed"`） |
| `web/src/i18n/request.ts` | Server Component 用メッセージ読み込み |
| `web/src/i18n/navigation.ts` | i18n 対応の Link / useRouter / usePathname |
| `web/src/i18n/global.d.ts` | TypeScript 型拡張（メッセージの型安全性） |
| `web/src/middleware.ts` | next-intl Middleware |

### ドメイン用語の英語表記

| 日本語 | 英語 | 方式 |
|--------|------|------|
| Status Projection | [Product Name] | ローマ字 |
| Item | Kiroku | ローマ字 |
| Label | Label | 意訳 |
| Project Dashboard | Project | 意訳 |

## 8. 開発の始め方 (Quick Start)

```bash
make setup    # 初回: 依存インストール → API 生成 → 全起動
make dev      # 2回目以降: 全サービス起動
```

### 主要コマンド（抜粋）

| コマンド | 説明 |
|---|---|
| `make setup` | 初回セットアップ（依存インストール → API 生成 → 全起動） |
| `make dev` | 全サービス起動（コンテナ + FE 開発サーバー） |
| `make up` / `make down` | コンテナの起動 / 停止・削除 |
| `make web-dev` | FE 開発サーバーのみ起動 (http://localhost:3001) |
| `make web-storybook` | Storybook 起動 |
| `make api-gen` | Zod → openapi.json → 型・クライアント・モック再生成 |
| `make web-test` | FE 単体テスト実行（Vitest） |
| `make web-e2e` | FE E2E テスト実行（Playwright ヘッドレス、MSW モック） |
| `make web-e2e-api` | FE E2E テスト実行（実 Rails API 通信、`docker compose up` 必要） |
| `make api-test` | BE テスト実行（開発コンテナ内） |
| `make api-lint` | BE Lint 実行（RuboCop） |
| `make ci` | フル CI パイプライン（BE test → Lint → FE test → Lint → E2E） |
| `make exec` | バックエンドコンテナに入る |
| `make console` | Rails コンソール起動 |
| `make sync` | AI スキル + エージェント + ルールを `.claude/` → `.agents/` に同期 |

## 9. テスト環境

### 開発用テスト（人間向け）

トップレベルの `docker compose` を使用。ポートは固定。

```bash
make up              # コンテナ起動（DB:5432, API:3000, Firebase:9099）
make api-test        # BE テスト（RSpec）
make api-lint        # BE Lint（RuboCop）
make web-test        # FE 単体テスト（Vitest）
make web-e2e         # FE E2E テスト（MSW モック）
make web-e2e-api     # FE E2E テスト（実 API 通信）
make ci              # フル CI パイプライン
```

### 隔離テスト環境（LLM / CI 向け）

`backend/docker-compose.test.yml` を使用。開発用と異なるポート帯（1xxxx）で動作するため共存可能。

```bash
cd backend
make up              # 隔離コンテナ起動（DB:15432, API:13000, Firebase:19099）
make test            # RSpec 実行
make lint            # RuboCop 実行
make e2e             # Playwright E2E（実 API 通信）
make ci              # 全部通し（up → test → lint → e2e）
make down            # 停止・削除
```

| サービス | 開発用ポート | 隔離テスト用ポート |
|---|---|---|
| PostgreSQL | 5432 | 15432 |
| Rails API | 3000 | 13000 |
| Firebase Auth Emulator | 9099 | 19099 |
| Firebase Emulator UI | 4000 | 14000 |

## 10. 現在のステータス

**設計フェーズ** — MVP ([FEATURE-ID]) の設計を進行中。

- 要求定義・要件定義: 作成済み
- 画面設計: 22画面の詳細設計完了
- DB設計: 15テーブルの定義完了
- 詳細設計: BE Spec・FE・UI ガイドライン・認証認可設計作成済み
- FE i18n（国際化）: 対応完了（next-intl、日本語/英語、言語切替 UI）
- API設計: 未着手
- タスク状況: [tasks/TODO.md](tasks/TODO.md) を参照
