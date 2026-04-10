# Query 層

集計値・計算結果を Value Object で返す。read 寄り。

## 判定基準

- AR Relation をそのまま返す → Finder（`app/finders/`）
- 集計値・計算結果 → Query（`app/queries/`）

## ルール

- Hash で返さない。必ず Value Object を使う
- SQL にユーザー入力を直接埋め込まない
- API バージョンに非依存。`v1/` namespace は付けない
