---
paths:
  - "backend/app/**/*.rb"
  - "backend/config/**/*.rb"
---

# バックエンド共通規約（ポータブル）

Rails API プロジェクト全般に適用できるレイヤー責務規約。

## レイヤー責務（厳守）

- **Controller**: 認証・認可・交通整理のみ。`save!` / `create!` 禁止。レスポンスは必ず Serializer 経由
- **Form Object**: すべての Create/Update で使用。形式検証（必須・型・範囲）を担う
- **Service Object**: すべてのデータ更新をここで実行。トランザクション管理・副作用の実行
- **Model**: 自身の状態だけで完結するドメインロジック。表示整形は Presenter 等に分離
- **Serializer**: レスポンスに含めるフィールドを明示的に選択。ビジネスロジック禁止

## トランザクション

- Service Object 内で `ActiveRecord::Base.transaction` を使用
- 破壊的メソッド（`save!`, `create!`）または明示的な `raise` でロールバックを保証

## Enum 設計

- DB には整数で格納する（`enum status: { scheduled: 0, settled: 1 }`）
- Rails の enum アクセサが文字列を返すため、Serializer でそのまま使用可能
