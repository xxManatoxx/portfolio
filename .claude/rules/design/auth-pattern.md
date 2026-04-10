---
paths:
  - "web/src/lib/**"
  - "backend/app/controllers/**"
---

# 認証認可パターン

## トークンフロー

- Firebase Authentication の ID Token（JWT、1時間有効）を `Authorization: Bearer` で送信
- Rails API は `ruby-jwt` で自己検証（`firebase_id_token` gem は Redis 依存のため不採用）
- Project Dashboardスコープは `X-Notebook-Id` カスタムヘッダーで指定

## フロントエンド

- Firebase ID Token は Firebase SDK（`auth.currentUser`）に管理させる
- `getIdToken(false)` を毎リクエスト呼出（SDK 内部キャッシュ + 自動リフレッシュ）
- `localStorage` / `sessionStorage` への保存禁止（XSS リスク）
- 401 時: 強制リフレッシュして 1 回リトライ → 再度 401 ならログアウト

## バックエンド

- Firebase 公開鍵を `Cache-Control: max-age` に従いインメモリキャッシュ
- 検証: 署名（RS256）、`aud`（PROJECT_ID）、`iss`、`iat`、`exp`（30 秒リウェイ）
- `current_user` は `payload["sub"]`（firebase_uid）で User 検索
- Project Dashboard認可: `current_user` のメンバーシップで `X-Notebook-Id` の所属確認 → `acts_as_tenant` でスコープ設定
