---
name: frontend-guidelines
description: Next.js App Router の責務判断フロー。コンポーネント配置先・Client Component化・Hooks切り出しの判断基準。
---

# Frontend 責務判断フロー

新しいコンポーネントやロジックを実装する際、どこに配置するかを以下の Q&A で判断する。
制約（Do/Don't）は `.claude/rules/frontend/architecture.md` を参照。

## コンポーネントの配置先

- **Q1. ルーティング・メタデータ・レイアウトに関わるか？**
  - Yes → `src/app/` に配置。ビジネスロジックは書かない。Feature Component を配置するだけに留める
- **Q2. 特定のドメイン（機能）に依存するか？**
  - Yes → `src/features/[feature]/components/` に配置。そのドメインの UI と挙動を実現する
  - No → `src/components/ui/` に配置。ドメイン知識を持たない汎用 UI 部品として設計する
- **Q3. 複数の Feature で共有したいロジックか？**
  - Yes → ドメイン知識を一切持たない「純粋な UI レイヤー」として `src/components/` に定義する

## Server Component / Client Component の判断

**Server Components がデフォルト。** 以下に該当する場合のみ Client Component に切り出す。

- **Q1. useState / useReducer が必要か？**
  - Yes → Client Component
- **Q2. useEffect / ライフサイクルが必要か？**
  - Yes → Client Component
- **Q3. ブラウザイベント（onClick, onChange 等）のハンドリングが必要か？**
  - Yes → Client Component
- **Q4. searchParams で解決できないか？**
  - タブ切り替え・ソート順・フィルタ条件 → searchParams（URL）で管理し、Server Component のまま処理するのが第一選択

**Client Component は末端（Leaf）に配置し、Server Component ツリー内で最小限に留める。**

## Custom Hooks の判断基準

### Hook に切り出すべきか？

- **Q1. 複数のコンポーネントで同じ状態管理・副作用のパターンが繰り返されているか？**
  - Yes → Hook に切り出す
  - No → コンポーネント内にロジックを留める（早すぎる抽象化を避ける）
- **Q2. ロジックが UI の表示から独立してテスト可能か？**
  - Yes → Hook に切り出すとテストが書きやすくなる
  - No → コンポーネントと密結合している可能性が高い。無理に分離しない

### 共通 Hooks (`src/hooks/`) vs Feature Hooks (`src/features/[feature]/hooks/`)

- **Q1. 特定のドメインに依存するか？**
  - Yes → `src/features/[feature]/hooks/` に配置（例: `useEntryForm`, `useShiftCalculation`）
  - No → `src/hooks/` に配置（例: `useDebounce`, `useMediaQuery`, `useLocalStorage`）
- **Q2. API 通信を含むか？**
  - Yes → Feature Hooks に配置。Orval 生成の hooks をラップする形で実装する
  - No → 共通 Hooks の候補

### Hooks のアンチパターン

- **God Hook**: 1 つの Hook に複数の責務を詰め込む。フォーム管理と API 通信とバリデーションが1つの Hook にある場合は分割する
- **早すぎる抽象化**: 1 箇所でしか使わないロジックを Hook に切り出す。3 箇所以上で重複してから検討する
- **Props バケツリレーの代替**: コンポーネント階層の問題を Hook で解決しようとする。コンポーネント設計を見直す方が先
- **useEffect の乱用**: データ取得は Server Component で行う。Client Component の useEffect でフェッチしない
