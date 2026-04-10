---
status: resolved
---

# レビューコメント

### 良かった点

- **プロジェクト規定の徹底**: `Form Object`, `Service Object`, `Serializer` 層の責務が明確に分離されており、Controller が非常にシンプル（指示役）に保たれている。
- **堅牢なマルチテナント管理**: `ActsAsTenant` を利用し、リクエストヘッダーからノートブックを特定して自動でスコープ制限を行う設計が優れている。
- **エラーレスポンスの共通化**: `ApplicationController` で `render_error` を定義し、プロジェクト全体で統一された形式（RFC 7807 準拠）でのエラー返却が考慮されている。

### 気になった点

- **Service 内での検索スコープ**: `UpsertService` 内で `ItemGroup.find(@group_id)` を行っているが、`ActsAsTenant` の外側でも安全性を担保するため、`@project.item_groups.find(@group_id)` のように親からのトラバースを明示するのがより望ましい。
- **ネストされたエラーメッセージのトレース**: `ItemGroupForm` で複数の `ItemForm` のエラーを `errors.merge!` しているが、フロントエンド側で'n番目のActivity Itemのエラー'として識別できるよう、キーを `items[0].value` のようにネストさせる工夫があると、UI上での表示が容易になる。

### 修正点

- 

### 懸念点

- 