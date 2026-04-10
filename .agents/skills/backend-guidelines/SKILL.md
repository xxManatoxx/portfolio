---
name: backend-guidelines
description: Rails API のレイヤー判断フロー。Form/Model/Service/Value Object/Query の責務振り分け基準。
---

# Backend レイヤー判断フロー

新しいロジックを実装する際、どのレイヤーに配置するかを以下の Q&A で判断する。
制約（Do/Don't）は `.agents/rules/backend/architecture.md` を参照。

## Controller (`app/controllers`)

Controller は交通整理に徹する。ロジックの判断は不要。
- 認証・認可の確認 → Form でバリデーション → Service で処理 → Serializer でレスポンス

## Form Object (`app/forms`) に置くか？

- **Q1. 入力の形式を検証するか？**（必須チェック、型チェック、範囲チェック、フォーマットチェック）
  - Yes → Form Object で検証する
- **Q2. ビジネス上の状態や他のデータとの整合性を検証するか？**（Current Status不足、二重登録、期限切れ等）
  - Yes → Form Object ではなく Service Object または Model で検証する

## Model (`app/models`) に置くか？

- **Q1. その概念はドメインの言葉で表現できるか？**（ステークホルダーとの会話に出てくる概念か？）
  - No → Model 以外に配置する（表示整形は Presenter、値の計算は Value Object 等）
- **Q2. そのロジックは、自身のカラム・関連だけで完結するか？**
  - Yes → Model に定義する（状態判定、ドメイン計算、ビジネスルール等）
  - No → Service Object に配置する（他モデルの参照・更新が必要な場合）

## Service Object (`app/services`) に置くか？

以下のいずれかに該当すれば Service Object に配置する:
- 複数モデルの整合性を担保する処理
- DB トランザクションが必要な処理
- 副作用（ログ記録、通知、統計更新等）を伴う処理
- Model の Q2 で「自身の状態だけで完結しない」と判断されたロジック

**全てのデータ変更（Create/Update/Delete）は Service Object を経由する。**

## Value Object (`app/values`) に置くか？

以下の 3 条件を全て満たす場合は Value Object として定義する:
- 識別子（ID）が不要である（同値性で比較する）
- 外部状態に依存せず自己完結している
- 不変（Immutable）である

## Query Object (`app/queries`) に置くか？

- **Model Scope で十分か？** → モデルの本質的な定義（active、recent 等の単純な条件）なら Scope で定義
- **Query Object が必要か？** → 3 つ以上の JOIN、複雑なサブクエリ、ユースケース特化の動的検索条件がある場合
