# Backend (Rails API)

[Product Name]（[プロジェクト名]）のバックエンド API。

## 技術

| 項目 | バージョン |
|---|---|
| Ruby | 3.3.x（`.ruby-version` 参照） |
| Rails | 7.1.x（API モード） |
| PostgreSQL | 16 |
| Serializer | Alba |
| テスト | RSpec + Skooma（OpenAPI スキーマ検証） |

## ディレクトリ構成

```text
app/
├── controllers/   # 認証・認可・交通整理のみ
├── forms/         # 入力検証・ビジネスルール（Form Object）
├── services/      # データ更新・トランザクション・副作用（Service Object）
├── models/        # ドメインロジック（自身の状態で完結するもの）
├── serializers/   # レスポンスフィールドの選択（Alba）
├── preloaders/    # Serializer 向けの association プリロード
├── values/        # Value Object
├── queries/       # 複雑なクエリ
├── finders/       # 検索・フィルタリング
└── jobs/          # バックグラウンドジョブ
spec/
├── requests/      # Request Spec（API の結合テスト）
├── forms/         # Form Object のテスト
├── services/      # Service Object のテスト
└── factories/     # FactoryBot ファクトリ
```

## API 定義との連携

API のスキーマ定義は `packages/api-contract/` で管理されています（Zod → OpenAPI）。
バックエンドでは生成された `openapi.json` を Skooma で参照し、Request Spec でレスポンスのスキーマ検証を行います。

```text
packages/api-contract/schemas/*.ts → openapi.json → spec で自動検証
```

スキーマ変更時はプロジェクトルートで `make api-gen` を実行してください。

## 開発方法

```bash
# プロジェクトルートから
make up           # コンテナ起動（Rails API + PostgreSQL）
make exec         # コンテナに入る
make console      # Rails コンソール起動
```

- 全ての Create / Update は Form Object → Service Object 経由で行う（Model への直接操作禁止）
- Controller は認証・認可・交通整理のみ。レスポンスは必ず Serializer 経由
- Serializer 内での DB クエリ発行禁止。プリロードは Preloader で事前に行う
- リソース取得は必ず親から辿る（例: `project.item_groups.find(id)`）

詳細な規約は [バックエンド共通規約](../.claude/rules/backend/common.md) / [PJ固有規約](../.claude/rules/backend/architecture.md) を参照。

## テスト実行

```bash
# 開発コンテナ内で実行（make up 後）
make api-test
make api-test spec=spec/requests/api/v1/item_groups_spec.rb

# テスト専用環境で実行（開発環境と独立したポート・DB）
make test-up                # 環境起動
make test-run               # 全テスト実行
make test-run spec=spec/requests/api/v1/item_groups_spec.rb
make test-down              # 環境停止・削除
```

## DB マイグレーション

```bash
make exec                           # コンテナに入る
bundle exec rails db:migrate        # マイグレーション実行
bundle exec rails db:rollback       # ロールバック
```

## リンター

```bash
make api-lint           # RuboCop 実行
make api-lint fix=1     # 自動修正付き
```
