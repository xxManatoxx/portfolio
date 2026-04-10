# フロントエンド詳細設計（Next.js App Router）

本ドキュメントは、プロジェクト'[Project Name] ([Product Name])'におけるフロントエンドの具体的な実装パターンを定義する詳細設計書です。

## 1. サーバーサイド状態管理（URL State）

'論点3：URL as Single Source of Truth'に基づき、UI の切り替えは極力 URL のクエリパラメータ（`searchParams`）で管理する。

### 1.1 サーチパラメータによるタブ実装パターン

```tsx
// src/features/transactions/components/TransactionDashboard.tsx (Server Component)
import Link from 'next/link';

type Props = {
  tab?: string;
};

export function TransactionDashboard({ tab = 'list' }: Props) {
  return (
    <div>
      <nav className="flex gap-4 border-b mb-4">
        {/* Link による遷移。Next.js がプリフェッチするため高速 */}
        <Link
          href="?tab=list"
          className={tab === 'list' ? 'border-b-2 border-primary' : ''}
        >
          一覧表示
        </Link>
        <Link
          href="?tab=chart"
          className={tab === 'chart' ? 'border-b-2 border-primary' : ''}
        >
          グラフ表示
        </Link>
      </nav>

      <div>
        {tab === 'list' ? <TransactionList /> : <TransactionChart />}
      </div>
    </div>
  );
}
```

---

## 2. フォームとバリデーション（RHF + Zod）

'論点4：Schema as Single Source of Truth'に基づく、フォーム実装の標準パターン。

### 2.1 Zod スキーマの定義

バリデーションルールは、Feature ごとの `types/` または `schemas/` に定義する。
API の型は `@portfolio/api-contract` からインポートし、整合性を取る。

```typescript
// src/features/transactions/types/transactionFormSchema.ts
import { z } from 'zod';

export const transactionFormSchema = z.object({
  value: z.number().min(1, 'Valueを入力してください'),
  categoryId: z.string().min(1, 'カテゴリを選択してください'),
  transactionDate: z.string().min(1, 'Transaction Dateを入力してください'),
  note: z.string().max(500, 'メモは500文字以内で入力してください').optional(),
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;
```

### 2.2 フォームコンポーネントの実装

`react-hook-form` の `useForm` と `zodResolver` を組み合わせて使用する。
データの送信には Orval が生成した `useMutation` フックを使用する。Server Actions は採用しない。

```tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePostApiV1Transactions } from '@portfolio/api-contract';
import { transactionFormSchema, type TransactionFormValues } from '../types/transactionFormSchema';

export function TransactionCreateForm() {
  const { mutate, isPending } = usePostApiV1Transactions();

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      value: 0,
      categoryId: '',
    },
  });

  const onSubmit = (data: TransactionFormValues) => {
    mutate({ data });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* 実際の入力フィールドは shadcn/ui の Form コンポーネントを用いて実装 */}
    </form>
  );
}
```

---

## 3. UIコンポーネントとスタイリング（shadcn/ui）

'論点2：Autonomous UI & Standard Utility'に基づくスタイリング規約。

### 3.1 カスタマイズの原則

- `src/components/ui/` 配下のコンポーネントは、直接編集してプロジェクト固有の変更（角丸の調整、デフォルト色の変更等）を加えてよい。
- 特定のドメイン知識を `src/components/ui/` に持ち込まない。

### 3.2 TailwindCSS の利用

- 複雑な条件分岐によるスタイル切り替えには `cva` (class-variance-authority) または `clsx` / `tailwind-merge` を使用する。
- マジックナンバー（`w-[123px]` 等）は避け、Tailwind のデフォルトスケールを使用する。

---

## 4. Enum の表示ラベル管理パターン

### 4.1 設計方針

Enum の表示ラベル（日本語）は `api-contract` パッケージ内で定義し、FE・BE 共通の単一の真実の源とする。

- **BE** は Enum のキー（英語）をそのまま扱う
- **FE** は `api-contract` からラベルマップをインポートして表示に使用する
- Enum の追加・変更は `api-contract` の更新のみで管理でき、TypeScript の型チェックで漏れを検知できる
- 命名規則: `{ENUM_NAME}_LABELS`（例: `EXPENSE_SCOPE_LABELS`, `TRANSACTION_STATUS_LABELS`）

### 4.2 api-contract での定義

実際のファイルは `packages/api-contract/enums/` 配下に配置されている。

```ts
// packages/api-contract/enums/outflowScope.ts（実装済み）
import type { OutflowScope } from "../generated/types";

export const EXPENSE_SCOPE_LABELS: Record<NonNullable<OutflowScope>, string> = {
  organization: "家族",
  child:     "子供",
  personal:  "個人",
} as const;
```

### 4.3 FE での使用例

**表示**
```tsx
import { EXPENSE_STICKER_LABELS } from "@portfolio/api-contract";

<span>{EXPENSE_STICKER_LABELS[item.outflow_label]}</span>
// → "家族" / "子供" / "個人"
```

**プルダウン選択肢の生成（shadcn/ui の Select を使用）**
```tsx
import { EXPENSE_SCOPE_LABELS } from "@portfolio/api-contract";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const options = Object.items(EXPENSE_SCOPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

<Select onValueChange={onChange} defaultValue={value}>
  <SelectTrigger>
    <SelectValue placeholder="選択してください" />
  </SelectTrigger>
  <SelectContent>
    {options.map(({ value, label }) => (
      <SelectItem key={value} value={value}>
        {label}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

### 4.4 適用対象

同じパターンを適用する Enum 一覧（すべて `packages/api-contract/enums/` に実装済み）：

| 定数名 | 対象フィールド | 値 |
|---|---|---|
| `EXPENSE_SCOPE_LABELS` | Outflow区分 | organization / child / personal |
| `TRANSACTION_STATUS_LABELS` | ステータス | estimate / actual |
| `TRANSACTION_TYPE_LABELS` | 種別 | inflow / outflow |
| `SHIFT_STATUS_LABELS` | シフト状態 | scheduled / cancelled |
| `MEMBER_ROLE_LABELS` | メンバー権限 | admin / editor / viewer |
| `METHOD_TYPE_LABELS` | Payment Method種別 | credit_card / e_money / cash / direct_disbursement / other |
| `CANCELLATION_REASON_LABELS` | キャンセル理由 | sick_leave / store_reason / personal / other |

---

## 5. API 通信パターン（Orval + TanStack Query）

### 5.1 基本方針

API 通信には Orval が自動生成した TanStack Query フックを使用する。
フックは `@portfolio/api-contract` からインポートする。
`src/lib/apiClient.ts` は再エクスポートのみを行うファイルであり、直接 API 呼び出しのロジックは書かない。

```tsx
// ✅ 正しい使い方（Orval 生成フックを使用）
import { useGetApiV1Transactions, usePostApiV1Transactions } from '@portfolio/api-contract';

// データ取得（Client Component）
const { data, isLoading } = useGetApiV1Transactions({ params: { month: '2026-04' } });

// データ送信
const { mutate } = usePostApiV1Transactions();
mutate({ data: { value: 1000, ... } });
```

```tsx
// ❌ 使わないパターン（Aspida スタイル・直接 fetch・Service 層）
import { apiClient } from '@/lib/apiClient';
const response = await apiClient.api.v1.transactions.$get(); // 使用しない
```

### 5.2 MSW との連携

`NEXT_PUBLIC_API_MOCK=true` の場合、MSW が自動的に API をインターセプトしてモックデータを返す。
実装時は `.env.local` に `NEXT_PUBLIC_API_MOCK=true` を設定することで実際のバックエンドなしに動作確認できる。
MSW ハンドラは `make api-gen` で自動生成されるため、手動編集は不要。

---

## 6. カレンダー専用ドメインモデル（Value Object）

### 6.1 設計方針

カレンダー画面では、API から取得したItem（Item）のフラットなリストをそのまま UI で扱わず、カレンダー表示用の **Value Object（VO）** に変換して利用する。

- **集計ロジックの隠蔽**: '日付ごとのグルーピング''Payment Methodごとのサマリー''月次合計の算出'等の集計ロジックはすべて VO 内に閉じ込める
- **薄い UI コンポーネント**: UI 側は VO が提供する集計済みのプロパティを表示するだけに徹し、ロジックと表示を明確に分離する

### 6.2 配置

```text
src/features/calendar/
├── models/
│   └── CalendarMonth.ts     # カレンダー月の VO（日別グルーピング・月次集計）
├── components/
│   └── CalendarGrid.tsx     # VO のプロパティを表示するだけの薄い UI
└── hooks/
    └── useCalendarMonth.ts  # API データ → VO への変換を担うフック
```

### 6.3 VO の責務

| 責務 | VO 内で行う | UI 側で行わない |
|------|------------|----------------|
| 日付ごとのItemグルーピング | ✅ | ❌ |
| 日別の収支合計の算出 | ✅ | ❌ |
| 月次のInflow・Outflow・差引の集計 | ✅ | ❌ |
| Valueの省略表記（-80k 等）への変換 | ✅ | ❌ |
| cancelled Itemの除外 | ✅ | ❌ |

### 6.4 根拠

[決済日とCurrent Status Balance計算ロジック壁打ち §4](../../../discussions/決済日とCurrent Status Balance計算ロジック壁打ち.md) にて決定。通信仕様（DTO）とビジネスロジックを分離し、UI では'そのデータが何ができるか'というドメインの文脈で簡潔なコードを書けるようにする目的。
