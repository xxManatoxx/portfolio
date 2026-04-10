---
status: resolved
---

# レビューコメント

## 良かった点


## 気になった点

- annotate gem 欲しいですね
- エラーの基底クラスとそれを継承した各種エラークラスを用意してI18n対応もしておいて実装時に毎回定義しなくて良いようにしたいです
- backend/config/routes.rb ですが、フォルダでv1,v2, とか管理できなかったでしたっけ？今のままだとエンボポイント増えてきたときに見通しが悪くなりそうです
- N1 検知のGemも欲しいですね
- 権限管理の基盤は作っておいたほうが良いかも？（後々組み込んでいくのは大変そう）
- Itemの登録ってこんな單純な処理でしたっけ？

## 修正点

- backend/app/services/item_creation_service.rb アクティビティログを残さなくていいんでしたっけ？
- forms と service の Spec が実装されていないですが問題ないんでしたっけ？なぜ実装していないのか知りたいです

## 懸念点

- backend/config/environments/test.rb
  -  # RSpec request spec で全ホストを許可（テスト環境のみ）　ですが、こんな指定をしてしまうより、しっかりと通るような状態を定義した shared_context 等を backend/spec/support 等に用意して type: :request 等をSpecのTopレベルで指定したほうが良いと思います
- backend/app/services/firebase_auth_service.rb は Concerns とかにして共通処理しなくて大丈夫ですか？あちこちで認証サービス呼びます？ →　認証することが出来る共通処理としてまとめるイメージですがこれは議論したいです
  - backend/app/controllers/application_controller.rb で一括認証してしまっているので気になりました
- services 直下に 〇〇CreateServiceとなってますが、これServiceが増えても見通し悪くなりませんか？


## 追加レビュー内容

- backend/app/controllers/application_controller.rb の Spec が存在しない。認証・認可のコアロジック（`verify_jwt!` / `authenticate_user!` / `set_project!`）が一切テストされていない状態はセキュリティ上問題あり
- backend/spec/support/shared_contexts/workspace_context.rb の命名がドメイン用語違反。ドメイン用語辞書に `workspace` は存在せず、設定しているのは `project`（Project Dashboard）テナントとメンバーシップなので `project_context` が正しい
- 同 shared_context が `authenticate_user!` と `set_project!` を丸ごとスタブしており、ルール（外部サービス以外はモック禁止）に違反。`Shared::FirebaseAuthService.verify` のみをモックし、DB ロジック（User検索・メンバーシップ確認）は実際のロジックで動かすべき
- `ItemForm` / `V1::Items::CreateService` の命名がドメイン用語違反。ドメイン構造上の主エンティティは `ItemGroup`（Itemグループ）であり、以下の通り統一が必要
  - `app/forms/item_form.rb` → `app/forms/item_group_form.rb`（`ItemGroupForm`）
  - `app/services/v1/items/create_service.rb` → `app/services/v1/item_groups/create_service.rb`（`V1::ItemGroups::CreateService`）
  - `spec/forms/item_form_spec.rb` → `spec/forms/item_group_form_spec.rb`
  - `spec/services/v1/items/create_service_spec.rb` → `spec/services/v1/item_groups/create_service_spec.rb`
  - `app/controllers/api/v1/item_groups_controller.rb` 内の `ItemForm.new` / `V1::Items::CreateService` の参照も合わせて修正
- `ItemGroupForm` の構造がドメインと乖離している。現状はフラットな属性定義だが、`ItemGroup`（`name`）と `Item`（その他属性）の分離を Form 内で表現すべき
- `item_groups_controller.rb` の `item_params`（`params.permit(...)`）がコントローラーに漏れており責務違反。Form Object を使うなら許可パラメータの定義は Form が持ち、コントローラーは `ItemGroupForm.new(params)` のみ呼ぶべき
- `unless form.valid?` → `render_error` → `return` のパターンが全 Create/Update アクションで重複する。Concern（`FormValidatable` 等）に `validate_form!(form)` として切り出し、`ApplicationController` に `include` する設計にすべき。`ApplicationController` に直接追加すると肥大化するため Concern 分離が必須
- `item_groups_controller.rb` の `Item.includes(...).find(item.id)` による再取得はコントローラーの責務違反。責務の分離は以下の通り
  - Service: 作成・更新したオブジェクトをそのまま返す
  - Controller: Serviceの戻り値をSerializerに渡すだけ（再クエリ・アソシエーション指定を持たない）
  - Serializer: 必要なアソシエーションの解決を自己完結で行う
- `app/controllers/api/v1/users_controller.rb` の設計に2点の問題あり
  - `me` アクションでユーザーが存在しない場合に `404 Not Found` を返す設計は、'リソースが存在しない'という HTTP セマンティクスとして正当（議題#1で意図的に決定済み）
  - コントローラー名 `UsersController` の妥当性について以下の通り意見が分かれる
    - **RESTful観点**: `User` リソースを作成・参照するため `UsersController` は正統。`AuthController` は行為を指しており REST 的には非リソースでアンチパターンに近い
    - **テック観点**: `skip_before_action` が必要な時点で通常コントローラーと認証ルールが根本的に異なる。Firebase Auth との連携（初回登録フロー）は User CRUD とは別の関心事であり、将来プロフィール管理等が加わると責務が混在する
    - **結論**: `UsersController` を維持しつつ名前空間で分離する方針が現実的（`Auth::RegistrationsController` で auth フロー、`UsersController` で将来の User 管理）
  - `spec/requests/api/v1/users_controller_spec.rb` が存在しない。少なくとも以下を検証すべき
    - 登録済みユーザー → `200 exist`
    - 未登録ユーザー → `200 new_user`（現状は誤って404を返している）
    - JWTなし → `401`
    - `POST /users` 初回登録 → `201 created`
    - `POST /users` 重複登録 → `200 exist`

## 追加レビュー内容(議題未反映)

- backend/app/forms　以下もV1,V2などの考慮は不要か、V1と同じリクエストをV2も受け取るとは限らないのでは？
- backend/app/models/item.rb Form層でバリデーションしているので、ここではバリデーションは本当に危険なもの以外はしなくても良いのでは？それこそドメインロジック的な検証が必要であれば対応するでよいかなと思いましたが、異いかがでしょうか（Formsと同じ内容なので気になりました）
- backend/app/serializers/item_detail_serializer.rb の 33 行目と 42 行目の処理は forms でやるべき処理ですか？これはどちらも item_group で行うか検討が必要だと思います（）Serializersでモデル操作は責務として気になりました
- Serializers も forms 同様に V1,V2 でレスポンスが変わることは有り得そうなので考慮したほうが良いのでは？
- 些細な問題かもしれないですが、backend/app/services/v1/item_groups/create_service.rb のレコード生成処理はメソッド化したほうが良いかもですね。 call が肥大化している印象です
- backend/app/services/v1/item_groups/create_service.rb そもそも論ですが、これUpsertServiceにしちゃ駄目ですか？登録と編集で大きく処理が変わるような気もしない（編集時はグループは保持しつつItemsはデリーとインサートで洗替える想定ですが）ので、そのくらいなら一つのサービスで管理しても良いかなと思いました