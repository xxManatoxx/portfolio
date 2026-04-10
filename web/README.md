# Frontend (Next.js)

[Product Name]（[プロジェクト名]）のフロントエンド UI。

## 技術

| 項目 | バージョン / ツール |
|---|---|
| Next.js | 16.x（App Router） |
| React | 19.x |
| Node.js | 24.x |
| スタイリング | TailwindCSS 4 |
| フォーム | react-hook-form + zod |
| データ取得 | TanStack Query（Orval 生成フック） |
| 単体テスト | Vitest + React Testing Library |
| E2E テスト | Playwright（ヘッドレス Chromium） |
| コンポーネントカタログ | Storybook |

## ディレクトリ構成

```text
src/
├── app/           # ルーティング・レイアウト（ビジネスロジック禁止）
├── features/      # ドメインごとの機能モジュール（コンポーネント・hooks・types）
├── components/    # ドメイン非依存の汎用 UI 部品
├── hooks/         # 汎用カスタムフック
├── lib/           # ユーティリティ
├── mocks/         # MSW セットアップ
├── stories/       # Storybook ストーリー
└── test/          # テストセットアップ
e2e/               # Playwright E2E テスト
```

## API 定義との連携

API の型定義・クライアント・MSW モックは `packages/api-contract/` から生成されています。

```text
packages/api-contract/
├── schemas/       → Zod スキーマ（Single Source of Truth）
├── generated/
│   ├── types/     → TypeScript 型定義
│   ├── client.ts  → TanStack Query フック + fetch クライアント
│   └── client.msw.ts → MSW モックハンドラー
└── openapi.json   → OpenAPI 仕様
```

フロントエンドでは `@portfolio/api-contract` としてインポートします。
スキーマ変更時はプロジェクトルートで `make api-gen` を実行してください。

## 開発方法

```bash
# プロジェクトルートから
make web-dev          # 開発サーバー起動 (http://localhost:3001)
make web-storybook    # Storybook 起動 (http://localhost:6006)
```

- Server Components がデフォルト。`'use client'` は useState / useEffect / ブラウザイベントが必要な場合のみ
- UI 状態は URL（searchParams）で管理する（useState より URL を優先）
- データ取得は Server Component で行い、Client Component の useEffect でのフェッチは避ける

詳細な規約は [フロントエンド共通規約](../.claude/rules/frontend/common.md) / [PJ固有規約](../.claude/rules/frontend/architecture.md) を参照。

## テスト実行

```bash
# 単体テスト（Vitest + RTL）
make web-test

# E2E テスト（Playwright ヘッドレス、MSW モック）
make web-e2e
make web-e2e spec=e2e/home.spec.ts

# E2E テスト（実 Rails API 通信、docker compose up が必要）
make web-e2e-api
make web-e2e-api spec=e2e/api-auth.spec.ts
```

- 単体テスト: `src/**/*.test.{ts,tsx}` に配置
- E2E テスト: `e2e/*.spec.ts` に配置
- E2E 実行時は Next.js dev server が自動起動される（既に起動中なら再利用）
- `web-e2e-api` は Firebase Auth Emulator + Rails API との結合テスト。`docker compose up` で全サービス起動が前提
