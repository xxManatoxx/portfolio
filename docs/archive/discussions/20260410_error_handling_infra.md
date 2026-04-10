---
status: archived( 全体まとめたため )
---

# 20260410_エラーハンドリング基盤の整備

本ドキュメントは、BE（Rails API）/ FE（Next.js）のエラーハンドリング基盤整備に関する議論内容を記録するものです。

---

## 対象ドキュメント

- [ApplicationController](../../backend/app/controllers/application_controller.rb)
- [FormValidatable](../../backend/app/controllers/concerns/form_validatable.rb)
- [custom-fetch.ts](../../packages/api-contract/custom-fetch.ts)
- [error.ts（API Contract）](../../packages/api-contract/schemas/error.ts)
- [認証認可パターン](../../.claude/rules/design/auth-pattern.md)

---

## 決定事項サマリー

以下は各議題で**決定済み**の事項と、**未決定（要検討）** の事項の一覧です。詳細は各議題を参照してください。

**カラム定義**:
- `実装済`: コードへの反映が完了したら `[x]` にする。議論で決定しただけでは `[ ]` のまま
- `#`: 議題番号
- `議題`: 議題タイトル
- `決定内容` / `検討ポイント`: 決定内容または未決定の論点の要約（1行）

### 決定済み

| 実装済 | # | 議題 | 決定内容 |
|:------:|---|------|----------|
| （なし） |  |  |  |

### 未決定（要検討）

| 実装済 | # | 議題 | 検討ポイント |
|:------:|---|------|-------------|
| [ ] | 1 | BE: ErrorHandling Concern 抽出 | Concern の責務範囲とレスポンス形式統一の方針 |
| [ ] | 2 | BE: カスタム例外階層の要否 | 現時点で導入するか、将来に先送りするか |
| [ ] | 3 | FE: ApiError クラス導入 | レスポンスボディ保持とエラー型の設計方針 |
| [ ] | 4 | FE: 401 自動リトライの実装場所 | custom-fetch vs React Query グローバルハンドラ |
| [ ] | 5 | FE: Error Boundary / useApiError フックの要否 | 現時点の優先度と導入タイミング |

---

## 議題一覧

### 1. BE: ErrorHandling Concern の抽出

- **背景**: 現在 ApplicationController に `rescue_from` が 2 つ（`Pundit::NotAuthorizedError` → 403、`ActiveRecord::RecordNotFound` → 404）のみ。エラー種別を追加すると ApplicationController が肥大化する。また `ActiveRecord::RecordInvalid`（Repository の `save!` 失敗）が rescue されておらず、500 で返ってしまう。さらに `FormValidatable` のレスポンス形式 `{ errors: [{ field, message }] }` と `render_error` の RFC 7807 風形式 `{ type, title, status, detail }` が不統一。
- **議論の流れ**:
  - **オーナー**: ApplicationController にエラー処理が集中していて追加しにくい。エラー処理の Concern かサービスを用意したい。
  - **tech-critic**: ErrorHandling Concern への切り出しで十分。やるべきことは 3 つ: (1) `rescue_from` を Concern に移動、(2) `ActiveRecord::RecordInvalid` の rescue 追加、(3) `FormValidatable` のレスポンス形式を `render_error` に寄せて統一。実装見積は小（半日程度）。
- **検討事項**:
  - `render_error` に `field_errors:` オプションを追加し、バリデーションエラー時に `errors` 配列も含める方針でよいか
  - `StandardError` の catch-all（本番用 500 キャッチ）を入れるか。Rails 標準の `ActionDispatch::ShowExceptions` との住み分け
  - Concern 名: `ErrorHandling` でよいか
- **影響範囲**:
  - `backend/app/controllers/application_controller.rb` — `rescue_from` と `render_error` を移動
  - `backend/app/controllers/concerns/form_validatable.rb` — レスポンス形式を `render_error` 経由に変更
  - `packages/api-contract/schemas/error.ts` — 422 のスキーマを統一形式に合わせる可能性

#### 現行コードと改修イメージ

**現行: ApplicationController**
```ruby
rescue_from Pundit::NotAuthorizedError do
  render_error(status: :forbidden, type_key: "forbidden")
end

rescue_from ActiveRecord::RecordNotFound do
  render_error(status: :not_found, type_key: "not_found")
end

def render_error(status:, type_key:)
  render json: {
    type: "https://example.com/errors/#{type_key}",
    title: I18n.t("errors.#{type_key}.title"),
    status: Rack::Utils.status_code(status),
    detail: I18n.t("errors.#{type_key}.detail")
  }, status: status
end
```

**現行: FormValidatable（別形式）**
```ruby
def validate_form!(form)
  return true if form.valid?
  errors = form.errors.map { |error| { field: error.attribute.to_s, message: error.message } }
  render json: { errors: errors }, status: :unprocessable_content
  false
end
```

**改修案: ErrorHandling Concern**
```ruby
# app/controllers/concerns/error_handling.rb
module ErrorHandling
  extend ActiveSupport::Concern

  included do
    rescue_from ActiveRecord::RecordNotFound, with: :handle_not_found
    rescue_from ActiveRecord::RecordInvalid, with: :handle_record_invalid
    rescue_from Pundit::NotAuthorizedError, with: :handle_forbidden
  end

  private

  def handle_not_found(_exception)
    render_error(status: :not_found, type_key: "not_found")
  end

  def handle_record_invalid(exception)
    field_errors = exception.record.errors.map { |e| { field: e.attribute.to_s, message: e.message } }
    render_error(status: :unprocessable_content, type_key: "unprocessable_entity", field_errors:)
  end

  def handle_forbidden(_exception)
    render_error(status: :forbidden, type_key: "forbidden")
  end

  def render_error(status:, type_key:, field_errors: nil)
    body = {
      type: "https://example.com/errors/#{type_key}",
      title: I18n.t("errors.#{type_key}.title"),
      status: Rack::Utils.status_code(status),
      detail: I18n.t("errors.#{type_key}.detail")
    }
    body[:errors] = field_errors if field_errors
    render json: body, status: status
  end
end
```

**改修案: FormValidatable（render_error 経由に統一）**
```ruby
def validate_form!(form)
  return true if form.valid?
  field_errors = form.errors.map { |e| { field: e.attribute.to_s, message: e.message } }
  render_error(status: :unprocessable_content, type_key: "unprocessable_entity", field_errors:)
  false
end
```

---

### 2. BE: カスタム例外階層の要否

- **背景**: 将来的にビジネスロジック固有のエラー（Current Status Balance不足、二重登録等）が発生した場合、Rails 標準例外では表現しきれない可能性がある。
- **議論の流れ**:
  - **オーナー**: エラー種別を管理しやすく追加もしやすい基盤を用意したい。
  - **tech-critic**: 現時点では YAGNI。UseCase が独自例外を raise するケースがなく、Rails 標準例外で十分カバーできている。カスタム例外を導入すると'どこで何を raise するか'の規約が必要になり、UseCase / Repo / Form の責務境界と衝突するリスクがある。必要になった時点で `ApplicationError` を 1 つ追加すれば済む。
- **検討事項**:
  - 今は導入せず、ビジネスロジック例外が必要になった時点で追加する方針でよいか
  - 追加するとしたら、どのような階層構造にするか（`ApplicationError` → `BusinessLogicError` → 具体例外）

---

### 3. FE: ApiError クラスの導入

- **背景**: 現行の `custom-fetch.ts` は HTTP エラー時に `throw new Error(`HTTP ${status}: ${statusText}`)` しているだけで、レスポンスボディを捨てている。Orval 生成コードが `TError = ValidationError` で型パラメータを定義しているが、実行時に throw されるのは素の `Error` なので型が嘘になっている。422 のフィールド別エラー情報がフロントエンドで活用できていない。
- **議論の流れ**:
  - **オーナー**: FE もエラー関連の共通基盤を定義して、エラー種別ごとに拡張して使えるようにしたい。
  - **tech-critic**: ApiError クラスの導入は正当。レスポンスボディを捨てているのは実害のある欠陥で、Orval の型定義とも不整合。ただし `isValidationError` 等の getter メソッドは YAGNI で、`status` の直接比較で十分。配置場所は `api-contract` パッケージ内が妥当だが、Zod スキーマと責務が混ざる点は要検討。
- **検討事項**:
  - ApiError クラスの配置場所（`packages/api-contract/` 直下 or `web/src/lib/`）
  - 便利 getter（`isValidationError` 等）を付けるか、`status` の直接比較で十分か
  - `body` の型をどうするか（`unknown` → 利用側で Zod パースする形でよいか）

#### 現行コードと改修イメージ

**現行: custom-fetch.ts（エラーボディ未取得）**
```typescript
if (!response.ok) {
  if (response.status === 401) {
    console.error("Unauthorized, redirecting to login...");
  }
  throw new Error(`HTTP ${response.status}: ${response.statusText}`);
}
```

**改修案: ApiError クラス**
```typescript
// packages/api-contract/api-error.ts
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
    public readonly statusText: string,
  ) {
    super(`HTTP ${status}: ${statusText}`);
    this.name = 'ApiError';
  }
}
```

**改修案: custom-fetch.ts**
```typescript
if (!response.ok) {
  const body = await response.json().catch(() => null);
  throw new ApiError(response.status, body, response.statusText);
}
```

---

### 4. FE: 401 自動リトライの実装場所

- **背景**: `auth-pattern.md` に'401 時: 強制リフレッシュして 1 回リトライ → 再度 401 ならログアウト'と設計方針が明記されているが、未実装（`console.error` のコメントのみ）。
- **議論の流れ**:
  - **tech-critic**: `custom-fetch.ts` 内で完結させるのがシンプル。既に `tokenProvider` を保持しているので、401 を受けたら `getIdToken(true)` で強制リフレッシュしてリトライし、再度 401 なら throw する。React Query のグローバルハンドラだと `defaultOptions.mutations.onError` が個別の `onError` と**両方実行される**（React Query v5 の仕様）ため、二重 toast の事故リスクがある。
- **検討事項**:
  - `custom-fetch.ts` 内で 401 リトライを実装する方針でよいか
  - リトライ後も 401 の場合、ログアウト処理をどこで呼ぶか（`custom-fetch.ts` から直接 vs イベント発火）
  - Firebase SDK の `getIdToken(true)` は SDK 内部のリフレッシュトークンを使うため、リフレッシュトークンが期限切れの場合は例外が発生する。その場合のハンドリング

#### 改修イメージ

```typescript
// custom-fetch.ts 内
if (response.status === 401 && tokenProvider && !isRetry) {
  // 強制リフレッシュして 1 回リトライ
  const newToken = await tokenProvider(/* forceRefresh */ true);
  if (newToken) {
    return customFetch<T>(url, { ...options, headers: { ...headers, Authorization: `Bearer ${newToken}` } }, true);
  }
}
if (!response.ok) {
  const body = await response.json().catch(() => null);
  throw new ApiError(response.status, body, response.statusText);
}
```

---

### 5. FE: Error Boundary / useApiError フックの要否

- **背景**: 現在 Error Boundary（`error.tsx`）が未実装。また各コンポーネントの `onError` で同じパターン（`toast.error`）を繰り返している。
- **議論の流れ**:
  - **オーナー**: エラー種別ごとに拡張して使える共通基盤がほしい。
  - **tech-critic**: `useApiError` フックは YAGNI。サーバーサイド固有のバリデーションエラーをフィールド単位で表示する画面が出てきてから設計すべき。`error.tsx` は'予期しないランタイムエラー'の最終防衛線として入れるのはよいが、API エラーハンドリング基盤とは別の話。
- **検討事項**:
  - `error.tsx`（最終防衛線）は今回のスコープに含めるか
  - `useApiError` フックは、サーバーサイドバリデーションエラーの表示要件が出たタイミングで設計する方針でよいか
  - 各コンポーネントの `onError` での toast パターンの共通化は別途検討するか

---

## 議論ハイライト

### 1. BE: ErrorHandling Concern

| 発言者 | 発言要旨 |
|--------|----------|
| オーナー | ApplicationController にエラー処理が集中し追加しにくい。Concern かサービスで分離したい |
| tech-critic | Concern への切り出しで十分。カスタム例外はこの時点では YAGNI |
| tech-critic | `FormValidatable` のレスポンス形式を `render_error` に寄せることでレスポンス形式を統一できる。`render_error` に `field_errors:` オプションを追加するのが最小改修 |
| tech-critic | `ActiveRecord::RecordInvalid` の rescue 漏れは実害のあるバグ（500 で返る）。優先的に対処すべき |

### 3. FE: ApiError クラス

| 発言者 | 発言要旨 |
|--------|----------|
| tech-critic | `custom-fetch.ts` がレスポンスボディを捨てているのは実害のある欠陥。Orval の `TError = ValidationError` 型と実行時の `Error` が不整合 |
| tech-critic | `isValidationError` 等の便利 getter は YAGNI。`status` の直接比較で十分 |

### 4. FE: 401 リトライ

| 発言者 | 発言要旨 |
|--------|----------|
| tech-critic | React Query グローバルハンドラではなく `custom-fetch.ts` 内で完結させるべき。React Query v5 では個別 `onError` と両方実行されるため二重 toast のリスクがある |

---

最終更新日: 2026-04-10
