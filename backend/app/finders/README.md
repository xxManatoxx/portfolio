# Finder 層

AR Relation を返す絞り込み・一覧取得を担う。read 寄り。

## 判定基準

- AR Relation をそのまま返す → Finder
- 集計値・計算結果 → Query（`app/queries/`）

## 現状

YAGNI 原則により、Finder が必要なユースケースが発生するまで空。
