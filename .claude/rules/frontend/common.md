---
paths:
  - "web/src/app/**/*.{ts,tsx}"
  - "web/src/components/**/*.{ts,tsx}"
  - "web/src/features/**/*.{ts,tsx}"
  - "web/src/hooks/**/*.{ts,tsx}"
  - "web/src/lib/**/*.{ts,tsx}"
---

# フロントエンド共通規約（ポータブル）

Next.js App Router プロジェクト全般に適用できる規約。

## コンポーネント設計

- **Server Components がデフォルト**。`'use client'` は useState / useEffect / ブラウザイベントが必要な場合のみ
- Client Component は末端（Leaf）に配置し、Server Component ツリー内で最小限に留める
- タブ切り替え・ソート順などの UI 状態は `searchParams` で管理する（useState より URL を優先）

## ディレクトリ責務

- `src/app/` — ルーティング・メタデータのみ。ビジネスロジック禁止
- `src/features/[feature]/` — ドメイン固有のコンポーネント・hooks・types・services を閉じる
- `src/components/ui/` — ドメイン知識を持たない汎用 UI 部品のみ

## 型安全性

- `any` 型の使用禁止。スキーマ（Zod）からの型推論を基本とする
- フォームは `react-hook-form` + `zodResolver` で統一

## データ取得

- Server Component でのデータ取得を優先。Client Component の `useEffect` でのフェッチは避ける
- Server Actions は採用しない（明示的な API レイヤーを維持する）
- 生データ（DTO）を UI で直接扱わず、ドメインモデル / Value Object に変換して利用する

## スタイリング

- TailwindCSS でコンポーネント内にスタイルを完結させる
- 外部 CSS ファイルへの依存禁止
- UI 部品は WAI-ARIA 準拠でアクセシビリティを担保する
