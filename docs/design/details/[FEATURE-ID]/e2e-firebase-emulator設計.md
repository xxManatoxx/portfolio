# E2E テスト環境設計（Firebase Auth Emulator）

## 概要

Playwright E2E テストで実際の Rails API と通信するために、Firebase Auth Emulator を導入する。
現在の MSW モックによるフロントエンド単体 E2E に加え、FE ↔ BE 結合の E2E テストを可能にする。

---

## 現状と課題

| Activity Item | 現状 | 課題 |
|---|---|---|
| FE E2E | MSW モックで画面操作のみ | Rails との実通信がない |
| Rails 認証 | `FirebaseAuthService` でエミュレータ対応済み | FE 側の Firebase SDK 未導入 |
| docker-compose | db + web のみ | Firebase Emulator サービスなし |
| 認証認可設計 | セクション6にエミュレータ計画あり | 未実装 |

---

## ゴール

```
[Playwright] → [Next.js (port 3001)] → [Rails API (port 3000)] → [PostgreSQL]
                       ↓
              [Firebase Auth Emulator (port 9099)]
```

E2E テストが以下のフローを実行できること：
1. Firebase Emulator にテストユーザーを作成
2. Firebase SDK でログイン → ID Token 取得
3. ID Token + X-Project-Id で Rails API にリクエスト
4. Rails がエミュレータ発行の JWT をデコードし、正常にレスポンスを返す

---

## 実装スコープ

### Phase 1: インフラ（Firebase Emulator の追加）

| タスク | 詳細 |
|---|---|
| `firebase.json` 作成 | Auth のみ有効化、ポート 9099、UI ポート 4000 |
| Dockerfile 作成 | `infra/firebase-emulator/Dockerfile`（node + firebase-tools + JRE） |
| docker-compose.yml 更新 | `firebase-emulator` サービス追加、`web` に `FIREBASE_AUTH_EMULATOR_HOST` 追加 |

**プロジェクト ID**: `demo-portfolio`（`demo-` プレフィックスでクラウドアクセスを防止）

### Phase 2: フロントエンド（Firebase SDK 導入）

| タスク | 詳細 |
|---|---|
| `firebase` パッケージ追加 | `npm install firebase` |
| Firebase 初期化モジュール | `web/src/lib/firebase.ts` — `initializeApp` + 条件付き `connectAuthEmulator` |
| 認証プロバイダ | `web/src/components/providers/AuthProvider.tsx` — `onAuthStateChanged` でユーザー状態管理 |
| API クライアント更新 | `web/src/lib/api.ts` — `getIdToken()` で Authorization ヘッダー自動付与 |
| 環境変数追加 | `.env.local` に Firebase 設定を追加 |

**環境変数（認証認可設計セクション6準拠）:**

```
NEXT_PUBLIC_FIREBASE_API_KEY=fake-api-key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-portfolio
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
NEXT_PUBLIC_API_MOCK=false          # E2E 時は MSW を無効化
```

### Phase 3: E2E テストセットアップ

| タスク | 詳細 |
|---|---|
| `e2e/helpers/auth.ts` | Emulator REST API でユーザー作成・トークン取得 |
| `e2e/global-setup.ts` | テストユーザー作成 + Rails DB シードデータ投入 |
| `e2e/global-teardown.ts` | Emulator ユーザー全削除 |
| `playwright.config.ts` 更新 | globalSetup/Teardown 追加、認証済みプロジェクト設定 |
| Rails シードスクリプト | E2E 用の User + Project + Membership を作成 |

---

## 認証フロー（E2E テスト時）

### テストセットアップ

```
1. Firebase Emulator REST API でユーザー作成
   POST http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key
   → localId（firebase_uid）を取得

2. Rails DB にテストデータ投入
   User（firebase_uid = localId）
   Project
   ProjectMembership（user + project, role: admin）
   Category（project スコープ）

3. Firebase Emulator REST API でログイン
   POST http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key
   → idToken を取得
```

### テスト実行

```
4. Playwright がブラウザでアプリを開く
   → AuthProvider が onAuthStateChanged でユーザー状態を検知
   → API リクエスト時に Authorization: Bearer <idToken> を付与

5. Rails API がリクエストを受信
   → FIREBASE_AUTH_EMULATOR_HOST が設定済み → 署名検証スキップ
   → JWT ペイロードの "sub" で User 検索
   → X-Project-Id でProject Dashboardスコープ設定
   → 正常レスポンス
```

### 代替案: REST API のみでトークン取得（ブラウザ操作不要）

Firebase SDK を経由せず、REST API で直接 idToken を取得してヘッダーに注入する方式も可能。
ログイン画面の E2E が不要な場合はこちらの方がシンプル。

```typescript
// e2e/helpers/auth.ts
export async function getTestToken(email: string, password: string): Promise<string> {
  const res = await fetch(
    'http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  const data = await res.json();
  return data.idToken;
}
```

---

## docker-compose 構成（追加分）

```yaml
  firebase-emulator:
    build:
      context: ./infra/firebase-emulator
      dockerfile: Dockerfile
    ports:
      - "9099:9099"   # Auth Emulator
      - "4000:4000"   # Emulator UI（ブラウザでユーザー管理）
    environment:
      FIREBASE_PROJECT_ID: demo-portfolio

  web:
    environment:
      # 既存に追加
      FIREBASE_AUTH_EMULATOR_HOST: firebase-emulator:9099
      FIREBASE_PROJECT_ID: demo-portfolio
    depends_on:
      - db
      - firebase-emulator
```

---

## Playwright 設定の方針

```
projects:
  ├── "setup"        … テストユーザー作成・ログイン・storageState 保存
  ├── "chromium"     … 認証済みテスト（storageState 使用）
  └── "unauthenticated" … 未認証テスト（既存の home.spec.ts 等）
```

認証済みテストと未認証テスト（MSW モック）を共存させる。

---

## Rails テストデータ投入

E2E テスト用の seed スクリプトで以下を作成：

| テーブル | データ |
|---|---|
| users | firebase_uid = Emulator の localId, email = test@example.com |
| projects | name = "テストProject Dashboard" |
| project_memberships | user + project, role: admin |
| categories | Consumable Resource Cost・交通費・日用品（outflow）、Main Performance Revenue（inflow） |
| payment_methods | 現金、Institutional Card |
| members | テストメンバー |

投入方法の選択肢：
- **A**: `rails runner` で seed スクリプト実行（Playwright globalSetup から `docker compose exec`）
- **B**: Rails API 経由で作成（RegistrationsController + 各リソース API）

→ **A を推奨**（API が全リソース対応していない可能性があるため）

---

## 実装順序

```
Phase 1: インフラ
  1. firebase.json 作成
  2. infra/firebase-emulator/Dockerfile 作成
  3. docker-compose.yml 更新
  4. 動作確認（curl でユーザー作成・ログインできることを確認）

Phase 2: フロントエンド Firebase SDK
  5. firebase パッケージインストール
  6. web/src/lib/firebase.ts（初期化 + エミュレータ接続）
  7. web/src/components/providers/AuthProvider.tsx
  8. web/src/lib/api.ts（Authorization ヘッダー自動付与）
  9. .env.local 更新
  10. 動作確認（ブラウザでログイン → API 通信できることを確認）

Phase 3: E2E テスト
  11. e2e/helpers/auth.ts（Emulator REST API ヘルパー）
  12. backend/db/seeds/e2e.rb（テストデータ）
  13. e2e/global-setup.ts / global-teardown.ts
  14. playwright.config.ts 更新
  15. 認証付き E2E テスト作成
```

---

## 注意事項

- `FIREBASE_AUTH_EMULATOR_HOST` は本番環境に**絶対に設定しない**（署名検証が無効化される）
- `demo-` プレフィックスのプロジェクト ID を使う（クラウドリソースへの意図しないアクセス防止）
- エミュレータの JWT は署名なし（`alg: "none"`）。本番の RS256 とは異なる
- `connectAuthEmulator` は React Strict Mode での二重呼び出しを防御する必要がある
- Java ランタイムが必要（Dockerfile に OpenJDK を含める）
