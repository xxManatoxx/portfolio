# Runbook（障害対応手順書）

[Product Name]（[プロジェクト名]）の障害対応手順書です。
アラートが発火したとき、最初に何を見てどう判断するかを定義します。

updated_at: 2026-04-04

---

## 基本フロー

```
アラート発火
  → 本 Runbook の該当パターンを確認
  → ログ / メトリクスで状況把握
  → 対応実施
  → 復旧確認（エラーレート低下 / メトリクス正常化）
  → 事後分析（必要に応じて）
```

---

## パターン 1: Cloud Run 5xx エラー急増

### 最初に見るもの

Cloud Logging で以下を検索:

```
resource.type="cloud_run_revision"
severity=ERROR
```

`error_class` フィールドで原因を分類する。

### 判断基準と対応

| error_class | 原因 | 対応 |
|------------|------|------|
| `ActiveRecord::ConnectionNotEstablished` | DB 接続不可 | → パターン 2 へ |
| `ActiveRecord::ConnectionTimeoutError` | DB 接続数上限 | → パターン 2 へ |
| その他（直近デプロイ後に発生） | デプロイ起因 | → リビジョン切り戻し |
| その他（デプロイと無関係） | アプリバグ | → ログ調査 → 修正 |

### リビジョン切り戻し手順

```bash
# 1. 現在のリビジョン一覧を確認
gcloud run revisions list --service=SERVICE_NAME --region=asia-northeast1

# 2. 前のリビジョンに 100% トラフィックを切り替え
gcloud run services update-traffic SERVICE_NAME \
  --to-revisions=PREVIOUS_REVISION=100 \
  --region=asia-northeast1

# 3. 復旧確認（エラーレートが低下するか監視）
```

---

## パターン 2: Cloud SQL 接続数超過

### 最初に見るもの

Cloud Monitoring で以下を確認:

- メトリクス: `cloudsql.googleapis.com/database/postgresql/num_backends`
- 閾値: `max_connections × 0.7`（warning）、`× 0.8`（critical）

### 対応

```bash
# 1. Cloud Run の max-instances を一時的に下げる
gcloud run services update SERVICE_NAME \
  --max-instances=3 \
  --region=asia-northeast1

# 2. アイドル接続の確認（Cloud SQL に直接確認が必要な場合）
# ※ 通常は max-instances 削減で接続数は自然に減少する

# 3. エラーレートが収まったら max-instances を元に戻す
gcloud run services update SERVICE_NAME \
  --max-instances=ORIGINAL_VALUE \
  --region=asia-northeast1
```

### 根本対策（再発防止）

- `max_instances × pool_size ≤ max_connections × 0.8` の関係式を確認
- Cloud SQL のインスタンスクラスの引き上げを検討
- コネクションプール（PgBouncer / Managed Connection Pooling）の導入を検討

---

## パターン 3: Cloud SQL ディスク逼迫

### 最初に見るもの

Cloud Monitoring で以下を確認:

- メトリクス: `cloudsql.googleapis.com/database/disk/utilization`
- 閾値: 90% で通知

### 対応

1. **ストレージ自動拡張の確認**: Cloud SQL の設定で自動拡張が有効か確認する
2. **不要データの確認**: 大量のログデータ、古い一時テーブル等がないか確認
3. **ストレージ手動拡張**: 自動拡張が無効の場合、手動で拡張する

```bash
# ストレージサイズの確認
gcloud sql instances describe INSTANCE_NAME --format="value(settings.dataDiskSizeGb)"

# 手動拡張（縮小はできないので注意）
gcloud sql instances patch INSTANCE_NAME --storage-size=NEW_SIZE_GB
```

---

## パターン 4: 予算超過アラート

### 最初に見るもの

GCP Billing コンソール → コストDistribution Details

### 確認ポイント

| 確認Activity Item | 対応 |
|---------|------|
| Cloud Run のインスタンス数が想定を超えている | `max-instances` の設定を確認・修正 |
| Cloud SQL のインスタンスクラスが想定と異なる | Terraform の設定と実態を突合 |
| 不要なリソースが起動している | 停止 or 削除 |
| 外部からの大量アクセス（DDoS 等） | Cloud Run の Ingress 制限を確認 |

---

## エスカレーション

| 状況 | 対応 |
|------|------|
| 上記パターンで 15 分以内に復旧しない | チームメンバーに連絡 |
| データの損失・破損が疑われる | バックアップからのリストアを検討（手順は P1 で整備） |
| セキュリティインシデントの疑い | 全サービスの SA キーをローテーション、Cloud Audit Logs を確認 |
