---
paths:
  - "backend/spec/**"
---

# バックエンドテスト共通規約（ポータブル）

RSpec / FactoryBot を使うプロジェクト全般に適用できる規約。

## 基本方針

- 外部サービス以外はモック禁止。FactoryBot による実オブジェクトを使用
- 各テスト実行後に DB 状態の副作用を残さない

## Request Spec

- リクエスト送信（`post`, `patch` 等）は必ず `it` ブロック内で実行
- 1 リクエストに対する「ステータスコード」「DB の変化」「レスポンスボディ」は 1 つの `it` 内でまとめて検証

## 状態構築（Baseline + Delta）

- `let(:base_params)` で正常系を定義
- `let(:params)` で必要に応じて `merge` で差分上書き
- `it` 内での手続き的な変数代入は禁止
