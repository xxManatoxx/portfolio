---
paths:
  - "infra/**"
  - "docker-compose.yml"
  - ".github/workflows/**"
---

# インフラ規約（PJ固有: GCP）

## GCP

- リージョンは `asia-northeast1`（東京）に統一
- 専用サービスアカウントで最小権限。デフォルト Compute Engine SA 使用禁止
- 基本ロール（Editor, Viewer）は本番禁止。定義済みロールを使用
- Cloud Run: Ingress は `internal-and-cloud-load-balancing`。`all` 禁止
- Cloud SQL: Private IP 接続。Public IP のみでの接続は本番禁止
- シークレットは Secret Manager から注入。環境変数へのハードコード禁止
