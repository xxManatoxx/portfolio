---
paths:
  - "web/**/*.test.{ts,tsx}"
  - "web/**/*.stories.tsx"
  - "web/src/test/**"
  - "web/src/mocks/**"
---

# フロントエンドテスト規約（PJ固有）

## テスト対象の優先順位

- `src/features/` のドメインコンポーネントを優先
- 複雑なロジックを持つ Custom Hooks は単体テスト
- `src/components/ui/` の原子的 UI 部品はテスト不要（Storybook で視覚確認）

## Storybook（PJ固有の品質基準）

- Feature コンポーネントは `parameters.msw.handlers` で API モック必須
- 最低限「正常・空・エラー」の 3 状態をカバー
