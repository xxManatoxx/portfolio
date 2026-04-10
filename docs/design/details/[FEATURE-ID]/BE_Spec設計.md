# バックエンド・テスト詳細設計（RSpec）

本ドキュメントは、プロジェクト'[Project Name] ([Product Name])'における RSpec の具体的な実装パターンとヘルパーの構造を定義する詳細設計書です。

## 1. 共有コンテキスト (Shared Context)

### 1.1 `workspace: true` による自動セットアップ

Request Spec 等でメタデータ `workspace: true` を付与した場合、以下のセットアップを自動で行う。

- **Tenant**: `ActsAsTenant.current_tenant` に検証用の Workspace をセット。
- **Auth**: `sign_in(user)` を実行し、`current_user` がセットされた状態にする。
- **Isolation**: 隔離テスト用の `other_workspace` とそのデータを生成。

#### 実装イメージ (`spec/support/contexts/tenant_context.rb`)

```ruby
RSpec.shared_context 'auth_and_tenant_setup', workspace: true do
  let(:workspace) { create(:workspace) }
  let(:user) { create(:user, workspace: workspace) }
  let(:other_workspace) { create(:workspace) }

  before do
    set_current_tenant(workspace)
    sign_in(user)
  end

  after do
    ActsAsTenant.current_tenant = nil
  end
end
```

---

## 2. 認証ヘルパー (Auth Helpers)

### 2.1 `sign_in(user)`

Firebase 認証をバイパスし、コントローラーレベルで `current_user` を特定するためのスタブヘルパー。

- **場所**: `spec/support/auth_helpers.rb`
- **内容**: `ApplicationController` の認証メソッドを `allow_any_instance_of` 等でスタブ化、または Request Header にシミュレートしたトークンを挿入。

---

## 3. カスタムマッチャーと共有例

### 3.1 `it_behaves_like 'an_isolated_resource'`

'別テナントの ID を指定した際に 404 を返すこと'を検証する汎用テスト。

### 3.2 JSON スキーマ検証

Alba Serializer のレスポンスがフロントエンドの期待値を満たしているかを確認する。

- **マッチャー例**: `expect(response.body).to match_json_schema(:outflow)`

---

## 4. Request Spec 実装パターン (Base + Merge)

'何のテストか'を明確にし、保守性を高めるため、以下の **'ベース明示＋マージ型'** を標準とする。

### 4.1 基本構造

- **Arrange**: `let(:base_params)` で正常系を定義し、`let(:params)` で必要に応じて `merge` する。 `it` 内での変数代入は禁止。
- **Act**: `post`, `patch` 等のリクエスト実行を `it` 内に記述。
- **Assert**: ステータスコード、DBの変化、レスポンスボディ（Schema検証含む）を行う。

```ruby
RSpec.describe 'Outflows', type: :request, workspace: true do
  # --- Arrange (ベースデータ) ---
  let(:base_params) { attributes_for(:outflow) }
  let(:params) { { outflow: base_params } }

  describe 'POST /api/v1/outflows' do
    it '正常なパラメータで費目を作成できる' do
      # Act / Assert
      expect {
        post '/api/v1/outflows', params: params
      }.to change(Outflow, :count).by(1)

      expect(response).to have_http_status(:created)
      assert_schema_conform(201)
    end

    context 'Valueが不正な場合' do
      # --- Arrange (差分の明示) ---
      let(:params) { { outflow: base_params.merge(value: -100) } }

      it '422 Unprocessable Entity を返す' do
        post '/api/v1/outflows', params: params

        expect(response).to have_http_status(:unprocessable_entity)
        assert_schema_conform(422)
      end
    end
  end
end
```

---

## 5. OpenAPI ベースの契約テスト

### 5.1 `committee-rails` の導入
OpenAPI 定義ファイルを'正'として、Request Spec で自動検証を行う。

- **Gem**: `committee-rails`
- **検証実行**: `assert_schema_conform(200)` (成功時) や `assert_schema_conform(422)` (エラー時) をテスト内で呼び出す。

#### 実装イメージ (`spec/rails_helper.rb`)

```ruby
RSpec.configure do |config|
  config.include Committee::Rails::Test::Methods
  config.add_setting :committee_options
  config.committee_options = {
    schema_path: Rails.root.join('docs/design/api/openapi.yaml').to_s,
    query_hash_key: 'rack.request.query_hash',
    parse_response_by_content_type: false
  }
end
```

### 5.2 API 定義の管理ルール

- **配置場所**: `docs/design/api/` を基点とする。
- **管理方法**: 既存の `paths/`, `components/` 分割構成に従い、`$ref` を用いて保守性を高める。

---

---

## 7. スキーマ駆動バリデーションの実装案

### 7.1 `OpenApiValidator` の概念

`ActiveModel::Validator` を拡張し、OpenAPI 定義と照合する仕組みを導入する。

```ruby
class OpenApiValidator < ActiveModel::Validator
  def validate(record)
    schema = load_schema(options[:schema])
    data = record.attributes.deep_stringify_keys
    
    errors = JSONSchemer.schema(schema).validate(data)
    errors.each do |error|
      # エラーメッセージを Rails 標準の形式に変換して追加
      record.errors.add(error['data_pointer'], :invalid, message: error['type'])
    end
  end
end
```

### 7.2 Form Object Spec の記述例

Form Object のテストでは、スキーマによる制限（最小値・最大値・必須）が機能しているかを確認する。

```ruby
RSpec.describe OutflowForm, type: :model do
  describe 'Validation' do
    # 論点7で合意した'共通化'の適用例
    it 'value が負の数の場合はバリデーションエラーになること' do
      form = OutflowForm.new(value: -1)
      expect(form).to be_invalid
      expect(form.errors[:value]).to include('must be greater than or equal to 0')
    end
  end
end
```

### 論点7：異常系（422 Unprocessable Entity）の共通化

- **背景**: Form Object 等を用いたバリデーションエラーの形式は常に一定である。
- **決定事項**: **スキーマ駆動バリデーション (Schema-Driven Validation) を導入する。**
- **詳細**:
  - `json_schemer` 等を用い、OpenAPI 定義と Form Object を連動させる。
  - バリデーションエラーの形式を統一し、`shared_examples` で一括検証する。
- **メリット**: 二重管理（YAML と Ruby）を最小化し、AI が一貫した堅牢なバリデーションを実装できるようになる。

---

## 6. Service / Model Spec 実装パターン (Unit Spec)

Unit Spec では、'一つの論理的な振る舞い（Behavior）'を検証の単位とする。

### 6.1 基本構造

- **One-liner**: 単純な属性チェックやバリデーション検証には `is_expected.to` を用いて宣言的に記述する。
- **複数検証の集約**: 一つの計算ロジックの結果として、複数の関連する属性が同時に更新される場合は、1つの `it` 内でまとめて検証する。

```ruby
RSpec.describe OutflowCalculator, type: :model do
  describe '#execute' do
    let(:calculator) { described_class.new(outflows) }
    
    context '費目データが存在する場合' do
      # 単純な成否は One-liner で簡潔に
      it { expect(calculator.execute).to be_success }

      it '計算結果（合計・平均・件数）が正しく更新される' do
        calculator.execute
        
        # 密接に関連する結果をまとめて検証
        expect(calculator.total).to eq 1000
        expect(calculator.average).to eq 500
        expect(calculator.count).to eq 2
      end
    end
  end
end
```

---

## 議論ログ (Discussion Log)

- **2026-03-28**:
  - ユーザーより'Gem の再テストにならないか'という懸念点の指摘あり。
  - 対策として、ロジックのテストではなく'アプリケーションの設定漏れ検知'にフォーカスする方針で合意。
  - ユーザーより'本ドキュメントは Skills のための議論の場であり、詳細設計（コード定義等）は分離すべき'との指摘。
  - 対策として、`docs/design/details/[FEATURE-ID]/BE_Spec設計.md` を新設し、実装詳細はそちらへ集約することとした。
  - ユーザーより'OpenAPI (Swagger) 定義を用いた検証 Gem の導入'の提案あり。
  - 合意事項として、**OpenAPI-First (Contract-First)** な開発フローを採用し、`committee-rails` による自動検証を標準化することとした。
  - ユーザーより'Form Object で OpenAPI 定義を使った自動バリデーションができないか'という提案あり。
  - 合意事項として、**スキーマ駆動バリデーション** を採用し、型や必須チェックを YAML に寄せ、Form Object にはビジネスロジック検証のみを残す方針で合意。

---

**すべての論点（1〜7）が解決。設計フェーズ完了。**
