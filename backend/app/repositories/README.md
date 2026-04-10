# Repository 層

単一 Aggregate の find / save / destroy を担う。write 寄りの永続化層。

## テナントスコープ制約

- 初期化時に `project` を受け取り、全メソッドでテナントスコープを強制する
- `ResourceGroup.find(id)` のような直接呼び出しは禁止。必ず `project.resource_groups.find_by!(id:)` 経由

## eager load

Serializer 用の eager load（旧 Preloader の責務）を統合。`find_with_resource_entries` や保存後に preload を実行する。

## バージョニング

API バージョンに非依存。`v1/` namespace は付けない。
