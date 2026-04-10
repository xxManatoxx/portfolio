---
paths:
  - "web/**/*.test.{ts,tsx}"
  - "web/**/*.stories.tsx"
  - "web/src/test/**"
  - "web/src/mocks/**"
---

# フロントエンドテスト共通規約（ポータブル）

RTL / MSW / Storybook を使うプロジェクト全般に適用できる規約。

## 要素取得（実装漏洩の禁止）

- `getByRole`, `getByLabelText` を優先（ユーザー視点）
- `class`, `id`, `data-testid` による要素特定は原則禁止

## 非同期処理

- 非同期な要素の出現待ちは `findByXxx` を使用
- `waitFor` + `getByXxx` は特殊ケースのみ

## API モック（MSW）

- 通信モックは MSW を使用。`fetch` の直接モック禁止
- 共通レスポンス（Baseline）を定義し、`server.use()` で差分上書き（Delta）

## Storybook

- CSF 3.0 形式（`satisfies Meta<typeof Component>`）で記述する
- `play` 関数でインタラクションテストを記述（見た目確認だけにとどめない）
- MSW ハンドラなしで API コールするストーリーを作成しない
- **過剰な実装をしない**: 最低限の動作確認が取れるレベルに留める。Storybook 自体に複雑なロジックを書かない
