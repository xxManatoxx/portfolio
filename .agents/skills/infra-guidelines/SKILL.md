---
name: infra-guidelines
description: インフラ技術選定の判断基準と設計ドキュメントへの参照。詳細な設計値は設計ドキュメントを参照。
---

# インフラ判断基準

制約（Do/Don't）は `.agents/rules/infrastructure/conventions.md` を参照。
詳細な設計値・構成図・監視閾値・ログ規約は以下の設計ドキュメントを参照。

## 参照先

- **インフラ設計書**: `docs/design/details/LND-0001/インフラ設計.md`（GCP構成、VPC設計、Cloud Run/SQL設定値、監視閾値、ログフィールド定義、セキュリティチェックリスト）

## 技術選定の判断基準

新しい技術・サービスを導入する際は、以下の 4 軸で評価する。優先順位は上から順:

1. **セキュリティ** — 最低ラインを満たさない選択肢は除外する
2. **運用負荷** — 構築より運用が長い。3 ヶ月後・1 年後の運用を想像して選ぶ
3. **コスト** — 月額・初期コストの概算を必ず出す。「安いから」だけで選ばない
4. **移行容易性** — ベンダーロックインを避ける。標準技術（コンテナ、Terraform 等）を優先する

## MVP と将来を分けて考える

- 今必要なものと後から追加できるものを明確に区別する
- 過剰設計は避けるが、セキュリティの最低ラインは MVP でも妥協しない
- 「将来必要になるかも」で複雑化させない。痛みが出てから対応する

## 改善の優先度

| 優先度 | 実施時期 | 内容 |
|--------|---------|------|
| P0 | 初期実装フェーズ開始前 | 監視・アラート、Dockerfile適用範囲明記、予算アラート |
| P1 | staging 環境構築時 | State強化、VPC Flow Logs、Secret rotation、バックアップリストアテスト |
| P2 | 本番運用安定後 | Cloud Armor (WAF)、Binary Authorization、VPC Service Controls |

## IAM サービスアカウント命名規則

SA 作成時は以下の命名規則に従う:

| SA 名 | 用途 |
|---|---|
| `cloudrun-be-{env}` | Rails API 実行 |
| `cloudrun-fe-{env}` | Next.js 実行 |
| `deployer-{env}` | CI/CD デプロイ |
| `terraform` | Terraform 実行（環境共通、CI 経由のみ） |
| `scheduler-{env}` | バッチ/スケジューラ |

## セキュリティ最低ライン（MVP でも必須）

- [ ] IAM の最小権限（デフォルト SA を使わない）
- [ ] 通信の暗号化（HTTPS 強制）
- [ ] シークレットのハードコード禁止（Secret Manager 使用）
- [ ] Docker の非 root 実行
- [ ] CI/CD の OIDC 認証（SA キーを使わない）
- [ ] Cloud SQL の Private IP 接続
- [ ] State ファイルのリモート管理
- [ ] Cloud Audit Logs の有効化
