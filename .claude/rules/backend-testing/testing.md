---
paths:
  - "backend/spec/**"
---

# バックエンドテスト規約（PJ固有）

## OpenAPI 検証

- OpenAPI 定義との不整合を自動検知するため、Request Spec で `assert_schema_conform(status_code)` を必ず呼ぶ

## テナント認証のセットアップ

- `workspace: true` メタデータでテナント + 認証の自動セットアップ

## テナント分離の検証

- `it_behaves_like 'an_isolated_resource'` で別テナント ID → 404 を汎用テスト
