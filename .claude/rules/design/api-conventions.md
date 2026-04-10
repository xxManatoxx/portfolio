---
paths:
  - "packages/api-contract/**"
---

# API 設計規約（PJ固有）

## Zod スキーマ

- スキーマファイルは `packages/api-contract/schemas/` にリソース単位で配置
- ファイル名はケバブケース（`bank-account.ts`）
- `.openapi()` で description / example を付与
- 変更時は必ず `make api-gen` を実行
