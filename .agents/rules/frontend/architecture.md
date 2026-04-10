---
paths:
  - "web/src/app/**/*.{ts,tsx}"
  - "web/src/components/**/*.{ts,tsx}"
  - "web/src/features/**/*.{ts,tsx}"
  - "web/src/hooks/**/*.{ts,tsx}"
  - "web/src/lib/**/*.{ts,tsx}"
---

# フロントエンド規約（PJ固有）

## 型・API

- API の型は `@portfolio/api-contract` からインポートする
- API 通信は Orval 生成の `useMutation` / `useQuery` フックを使用する
