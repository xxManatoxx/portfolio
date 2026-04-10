---
paths:
  - "web/src/**"
  - "backend/app/**"
  - "infra/**"
  - "packages/**"
---

# セキュリティ規約

FE（Next.js）/ BE（Rails API）/ Infra 横断のセキュリティ制約。
OWASP Top 10 および OWASP API Security Top 10 を基盤とし、本プロジェクトに必要な範囲に絞っています。

PJ固有の認証実装パターン（Firebase Auth + acts_as_tenant）は `.claude/rules/design/auth-pattern.md` を参照。

## 1. 入力検証 (Input Validation)

- **信頼境界の明確化**: クライアントからの入力はすべて信頼できないものとして扱う。バリデーションは必ずサーバーサイドで行い、フロントエンドのバリデーションはUX目的のみとする。
- **型による防御**: 文字列のまま処理せず、受け取り時点で適切な型（整数、日付、Enum等）にキャストする。期待しない型の入力は早期に拒否する。
- **スキーマ駆動**: API のリクエスト/レスポンスは OpenAPI 定義に基づき、スキーマ外のフィールドを受け付けない。

## 2. 認証・認可 (Authentication & Authorization)

- **オブジェクトレベル認可の徹底**: APIエンドポイントごとに「このユーザーがこのリソースにアクセスする権利があるか」を必ず検証する。IDの差し替えによる他人のデータ取得（BOLA/IDOR）を防ぐ。
- **トークン管理**: セッショントークンやJWTは HttpOnly / Secure / SameSite 属性を設定し、クライアントサイド JavaScript からのアクセスを遮断する。localStorage / sessionStorage への保存は禁止。
- **権限昇格の防止（Mass Assignment 対策）**: リクエストボディに `role` や `admin` 等の権限関連フィールドが含まれていても、サーバーサイドで無視する。Strong Parameters で許可するパラメータを明示的に指定する。
- **認証エンドポイントの保護**: ログイン・パスワードリセット等の認証エンドポイントには必ずレートリミットを設ける（rack-attack 等）。

## 3. データ露出の防止 (Data Exposure Prevention)

- **最小限のレスポンス**: APIレスポンスには、そのエンドポイントの目的に必要なフィールドのみを含める。シリアライザ（Alba等）で明示的にフィールドを指定し、内部ID・他ユーザーの情報・デバッグ情報を露出させない。
- **エラーメッセージの制御**: 本番環境では、スタックトレースや内部実装の詳細をクライアントに返さない。エラーは汎用的なメッセージとエラーコードで返す。Rails の `config.consider_all_requests_local = false` を本番で徹底する。
- **環境変数の保護**: `NEXT_PUBLIC_` プレフィックスの付与は公開して問題ない値のみに限定する。秘密鍵・APIキー・データベース接続情報等をフロントエンドに露出させない。

## 4. インジェクション対策 (Injection Prevention)

- **SQL インジェクション**: クエリにユーザー入力を直接埋め込まない。必ずプレースホルダ（`?`）またはパラメータバインディングを使用する。動的検索条件の構築時は特に注意。
- **XSS（クロスサイトスクリプティング）**: ユーザー入力を `dangerouslySetInnerHTML` 等で直接レンダリングしない。React のデフォルトエスケープを信頼し、それを迂回しない。外部から取得した HTML/URL を無検証で表示しない。
- **CSRF**: 状態変更を伴うリクエスト（POST/PATCH/DELETE）には CSRF トークンによる検証を行う。Rails の `protect_from_forgery` を適切に設定する。

## 5. 通信のセキュリティ (Transport Security)

- **HTTPS の強制**: すべての通信を HTTPS 経由とし、HTTP でのアクセスはリダイレクトする。
- **CORS の最小化**: `Access-Control-Allow-Origin` にワイルドカード（`*`）を使用しない。許可するオリジンを環境変数で明示的に指定する。
- **レートリミット**: 認証エンドポイントだけでなく、コストの高いAPI（一括登録、検索等）にもレートリミットを検討する。

## 6. 依存関係のセキュリティ (Dependency Security)

- **脆弱性スキャン**: `npm audit` / `bundle audit` を CI パイプラインに組み込む。
- **依存更新**: Renovate で自動更新し、major バージョンアップは手動レビュー必須。
- **サプライチェーン攻撃対策**: GitHub Actions のバージョンは SHA pinning で固定する。
