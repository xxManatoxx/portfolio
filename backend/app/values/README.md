# Value Object 層

不変値（freeze）。Query の戻り値やValue・日付範囲等の表現に使用する。

## バージョニング

- `v1/`: API バージョンに依存する Value Object（Outlook, MonthlyFlow 等）
- ルート: API バージョンに非依存（ActivityResourceEntry 等）

## ルール

- 初期化時に `freeze` する
- ビジネスロジック（計算メソッド等）は持てるが、副作用は禁止
