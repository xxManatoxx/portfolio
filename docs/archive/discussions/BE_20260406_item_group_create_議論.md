---
status: resolved
---

# 20260406_item_group_create_議論 (BE設計およびAPIレスポンス改善)

本ドキュメントは、[20260406_item_group_create.md](./20260406_item_group_create.md) のレビュー結果に基づく、バックエンド設計とAPIレスポンスの改善に関する議論内容を記録するものです。

---

## 対象ドキュメント

- [バックエンドレビュー指摘事項](./20260406_item_group_create.md)
- [UpsertService.rb](../../../../backend/app/services/v1/item_groups/upsert_service.rb)
- [ItemGroupsController.rb](../../../../backend/app/controllers/api/v1/item_groups_controller.rb)

---

## 決定事項サマリー

以下は各議題で**決定済み**の事項と、**未決定（要検討）** の事項の一覧です。詳細は各議題を参照してください。

### 決定済み

| 実装済 | # | 議題 | 決定内容 |
|:------:|---|------|----------|
| [x] | 1 | 検索スコープの厳密化 | Service内での `.find` 時に `project.item_groups.find` のように親リソースから辿るよう明示する。プロジェクト規定としても明文化する。 |
| [x] | 2 | ネストされたエラーの表現 | `items[0].value` のようにインデックス付きのパスでバリデーションエラーを返し、FEでのマッピングを容易にする。 |
| [x] | 3 | レスポンスデータの整合性 | Group登録APIでは `ItemGroup` と属する `Item` 全体をセットで返す。Controllerでの再取得を廃止し、Serviceから返されたインスタンスを使用する。 |

### 未決定（要検討）

| 実装済 | # | 議題 | 検討ポイント |
|:------:|---|------|-------------|
| - | - | - | 全議題で方針が決定済み |

---

## 議題一覧

### 1. 検索スコープの厳密化

- **背景**: `UpsertService` で `ItemGroup.find` を使用している。
- **議論の流れ**:
  - **tech-critic**: `ActsAsTenant` に依存せず、Service 単位でも安全性が担保されるよう、常に親（project）から辿るべきと主張。
  - **オーナー**: 同意。また、これをプロジェクト全体のコーディングガイドラインとして明文化することを決定。
- **決定事項**:
  - `ItemGroup.find(id)` ではなく `@project.item_groups.find(id)` と記述する。
  - バックエンド開発の基本ルールとしてガイドラインに追加する。

### 2. ネストされたエラーの表現

- **背景**: 複数のエントリーを一括登録する際、どのエントリーのどのActivity Itemがエラーかフロントエンドで判別しにくい。
- **議論の流れ**:
  - **tech-critic**: `errors.merge!` による平坦化を廃止し、インデックス付きのキーへの変換が必要。
  - **consistency-checker**: FE (React Hook Form) では `items.0.value` 形式であればそのままエラーマッピングが可能なため、非常に有効。
  - **オーナー**: 全面的に同意。
- **決定事項**:
  - エラーキーを `items[index].field` 形式で構築して返却する仕組みを導入する。

### 3. レスポンスデータとエンティティの不整合

- **背景**: `ItemGroupsController` でGroupを保存した後、わざわざItemを再取得して `ItemDetailSerializer` で返している。
- **議論の流れ**:
  - **tech-critic**: APIの意味論として不自然。リソース作成APIは作成されたリソースそのものを返却すべき。
  - **consistency-checker**: Installment Allocationのケースでは一括で複数Itemが作成される。最初の1件しか返ってこない現状はFEにとっても不都合。
  - **オーナー**: 指摘の通り、Group と Items を一括で返すべきであると判断。また、Controller での冗長なクエリも廃止する。
- **決定事項**:
  - `ItemGroup` と、その子供である `Item` のリストを一括でシリアライズしてレスポンスに含める。
  - Service から返却されたインスタンスを、必要に応じて eager load した状態でそのまま Serializer に渡す。

---

## 最終更新日: 2026-04-06
