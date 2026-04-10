# 認可設計（Pundit 導入）

## 概要

ロールベースの認可を Pundit で実装する。テナントスコープ（acts_as_tenant）とは責務を分離し、'どのロールがどの操作を行えるか'を Policy クラスで一元管理する。

---

## 1. 背景・採用理由

### 現状の課題

- `require_role!(:admin)` が ApplicationController に直接定義されており、リソース × アクション単位の細かな制御ができない
- 後続の実装者がロール別の認可ルールを把握する基準がない
- `before_action` の付け忘れによる認可漏れを検出する仕組みがない

### Pundit を選定した理由

| 観点 | 判断 |
|---|---|
| API モードとの相性 | View 不要。Pure Ruby の Policy クラスのみ |
| acts_as_tenant との共存 | テナントスコープ = データ分離、Policy = 操作権限と責務が明確に分かれる |
| テスト容易性 | Policy は Plain Ruby Object。ロール × アクションのマトリクスを単体テストできる |
| 段階的導入 | リソース単位で移行可能 |
| コミュニティ | 8k+ stars、安定メンテナンス |

### 不採用の選択肢

- **CanCanCan**: Ability ファイル一極集中で肥大化しやすい。View 前提の設計
- **Action Policy**: 機能は豊富だがコミュニティが小さく、現状の規模では過剰
- **自前実装の継続**: editor/viewer 導入時に `before_action` が散在し、認可漏れリスクが高まる

---

## 2. ロール定義

| ロール | 内部名 | 権限概要 |
|---|---|---|
| 管理者 | `admin` | 全操作可能 |
| 編集者 | `editor` | Item・シフトの CRUD。設定系は閲覧のみ |
| 閲覧者 | `viewer` | 閲覧のみ |

※ MVP では全メンバーが admin。editor / viewer は将来の拡張用として Policy に定義しておく。

---

## 3. 設計方針

### 3-1. pundit_user のオーバーライド

Pundit はデフォルトで `current_user` を Policy に渡すが、本プロジェクトでは **project_membership**（Project Dashboard単位のロール）を渡す。

```ruby
def pundit_user
  @current_project_membership
end
```

### 3-2. 認可漏れの自動検出

```ruby
after_action :verify_authorized, unless: :skip_authorization?
```

認可不要なエンドポイント（auth/me 等）は `skip_authorization` で明示的にスキップする。

### 3-3. テナントスコープとの責務分離

| レイヤー | 責務 | 実装 |
|---|---|---|
| テナントスコープ | データ分離（他のProject Dashboardのデータに触れない） | acts_as_tenant |
| 認可 | 操作権限（このロールでこの操作ができるか） | Pundit Policy |

---

## 4. Policy 設計

### 4-1. ApplicationPolicy（基底クラス）

```ruby
class ApplicationPolicy
  attr_reader :membership, :record

  def initialize(membership, record)
    @membership = membership
    @record = record
  end

  def admin?     = membership&.role == "admin"
  def editor?    = membership&.role == "editor"
  def viewer?    = membership&.role == "viewer"

  def editor_or_above? = admin? || editor?
  def viewer_or_above? = admin? || editor? || viewer?
end
```

### 4-2. ItemGroupPolicy

| アクション | admin | editor | viewer |
|---|---|---|---|
| show | o | o | o |
| create | o | o | x |
| update | o | o | x |
| destroy | o | x | x |

---

## 5. 移行方針

1. `require_role!` メソッドは Policy 移行完了後に削除
2. 新規コントローラーは最初から Policy を使う
3. `after_action :verify_authorized` で認可漏れを CI で検出
