# UseCase 層

全操作（read / write）のエントリポイント。認可・トランザクション・Repo/Query の呼び出しを担う。

## 基底クラス

- **PrivateBaseUseCase**: 認可が必要な操作。`Pundit::Authorization` を include し、`call` → `execute` パターンで認可漏れを自動検知する
- **PublicBaseUseCase**: 認可不要の公開操作（ユーザー登録等）

## 使い方

```ruby
# 継承先は execute を実装する
class V1::ResourceGroups::CreateUseCase < PrivateBaseUseCase
  private

  def execute
    authorize ResourceGroup, :create?
    # ...
  end
end
```

## バージョニング

`v1/` namespace 配下に配置。基底クラスはバージョン非依存。
