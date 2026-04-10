# 未確定のOutflow・Inflowメモ機能（年単位の出費予測）

## メタ情報

| Activity Item | 値 |
|------|-----|
| 優先度 | 低 |
| 便利度 | 中 |
| ステータス | 未整理 |

## 背景

細かい日付は未定だが'この年にこういう出費がある'ことをメモしておき、日付・Valueが確定したらそのメモを正式なOutflowレコード（transaction）に変換できる仕組み。Inflowも同様。

## ユースケース

- '来年あたり車検がある（10万円くらい?）'→ メモとして登録
- 日程・Valueが確定 → メモから transaction に変換（見積もりステータスで登録）
- 年間の大まかな出費見通しを把握できる

## 出典

`docs/discussions/20260403_壁打ち.md` #25

## 備考

- 既存の `transactions`（status: estimate）との棲み分けが必要。estimate は日付・Valueが決まっている前提だが、メモは'まだ曖昧な段階'の情報。
- 別テーブル（`outflow_memos` 等）で管理するか、transactions に `status: draft` のような状態を追加するか。
- 着地予想の計算に含めるか含めないかの制御が必要。
