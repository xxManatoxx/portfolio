---
paths:
  - "infra/**"
  - "docker-compose.yml"
  - ".github/workflows/**"
---

# インフラ共通規約（ポータブル）

クラウドプロバイダーに依存しない Terraform / Docker / CI 全般の原則。

## Terraform

- 環境分離はディレクトリ方式（Workspaces 不使用）
- 環境固有の値は `terraform.tfvars` で管理。ハードコード禁止
- State はリモートバックエンド必須。ローカル保存・Git コミット禁止
- モジュールのネストは 1 段まで
- `terraform apply` は CI 経由のみ。ローカル実行禁止

## Docker（本番用）

- マルチステージビルド必須
- 非 root ユーザーで実行
- slim ベースイメージ + ダイジェスト固定（`latest` タグ禁止）
- シークレットをイメージに含めない

## CI/CD（GitHub Actions）

- Workload Identity Federation (OIDC) 必須。SA キー禁止
- アクションのバージョンは SHA pinning で固定
- イメージの受け渡しはダイジェスト指定（タグすり替え防止）
- 本番デプロイは Environment protection rules で承認必須
