---
paths:
  - "packages/api-contract/**"
  - "backend/db/**"
  - "docs/design/db/**"
---

# 設計共通規約（ポータブル）

API 設計・DB 設計の汎用原則。UI テキスト規約は `design/ui-text.md` を参照。

## API 設計（RESTful）

- エンドポイントは名詞（リソース名）で表現。動詞禁止
- リソース名は複数形・スネークケース（例: `/api/v1/bank_accounts`）
- `PUT` は原則不使用。`PATCH` を優先
- ネストは親子関係がある場合のみ 1 階層まで。深い場合はクエリパラメータでフィルタ
- 一覧 API はページネーション必須（`total_count`, `next_cursor` 等のメタ情報を含める）

| 状況 | ステータスコード |
|---|---|
| 取得成功 | `200 OK` |
| 作成成功 | `201 Created` |
| 更新・削除成功（ボディなし） | `204 No Content` |
| バリデーションエラー | `422 Unprocessable Entity` |
| 認証エラー | `401 Unauthorized` |
| 認可エラー | `403 Forbidden` |
| リソース未存在 | `404 Not Found` |

## DB 設計

- カラム名はスネークケース、テーブル名は複数形スネークケース（Rails 規約準拠）
- 第3正規形を基本。パフォーマンス上の理由がある場合のみ非正規化
