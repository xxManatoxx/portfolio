# Item一覧画面

## ワイヤーフレーム（Mobile）

```
┌─────────────────────────────────┐
│ Item一覧             [+] [一括] │
├─────────────────────────────────┤
│ [<] 2026年4月 [>]               │
├─────────────────────────────────┤
│ カテゴリ [全て ▼] Payment Method [全て ▼]│
│ Label [全て ▼]  種別 [全て ▼]  │
│ 並び替え [Effective Date 新しい順 ▼]      │
├─────────────────────────────────┤
│ 4/3  Operational Fixed Cost       住居   -¥80,000 │
│      予定  Direct Transfer              │
│ 4/1  食料品     Consumable Resource Cost    -¥5,000 │
│      済み  Institutional CardA               │
│ 4/5  日用品     日用品  -¥3,000 │
│      予定  電子マネー             │
│ 4/10 Main Performance Revenue       Main Performance Revenue  +¥350,000 │
│      予定  Direct Transfer              │
│ ...                             │
├─────────────────────────────────┤
│ ← 前へ  1 / 3  次へ →          │
├──────┬──────┬──────┬──────┬─────┤
│ ホーム │カレンダー│ [+]  │Item│ 設定 │
└──────┴──────┴──────┴──────┴─────┘
```

**空状態（Item0件の場合）:**
```
┌─────────────────────────────────┐
│ Item一覧             [+] [一括] │
├─────────────────────────────────┤
│ [<] 2026年4月 [>]               │
├─────────────────────────────────┤
│                                 │
│    まだItemがありません            │
│    [+ 最初のItemを登録する]       │
│                                 │
├──────┬──────┬──────┬──────┬─────┤
│ ホーム │カレンダー│ [+]  │Item│ 設定 │
└──────┴──────┴──────┴──────┴─────┘
```

## ワイヤーフレーム（PC）

```
┌──────────┬──────────────────────────────────────────────────────┐
│ サイドバー │ Item一覧                          [+ 新規] [一括登録] │
│          ├──────────────────────────────────────────────────────┤
│ [ホーム]   │ [<] 2026年4月 [>]                                   │
│ [カレンダー]│                                                     │
│ [Item]    │ カテゴリ [全て▼] Payment Method [全て▼] Label [全て▼] 種別 [全て▼]│
│ [シフト]   │ 並び替え [Effective Date 新しい順 ▼]                              │
│          ├──────────────────────────────────────────────────────┤
│ [設定]    │ Effective Date  │ Item Name    │ カテゴリ│ Payment Method │ 状態 │ Value    │
│          │────────┼────────┼────────┼────────┼─────┼────────│
│          │ 4/3    │ Operational Fixed Cost    │ 住居   │ Direct Transfer│ 予定 │-¥80,000│
│          │ 4/1    │ 食料品  │ Consumable Resource Cost   │ Institutional CardA │ 済み │ -¥5,000│
│          │ 4/5    │ 日用品  │ 日用品 │ 電子マネー│ 予定│ -¥3,000│
│          │ 4/10   │ Main Performance Revenue    │ Main Performance Revenue   │ Direct Transfer│ 予定 │+¥350,000│
│          │ 4/14   │ 通信費  │ 通信   │ 口座引落│ 予定 │-¥12,000│
│          │ ...    │ ...     │ ...    │ ...    │ ...  │ ...    │
│          ├──────────────────────────────────────────────────────┤
│          │ ← 前へ  1 / 3  次へ →                                │
│ [+ 登録]  │                                                     │
└──────────┴──────────────────────────────────────────────────────┘
```

## Activity Item定義

| Activity Item名 | 型 | 必須 | バリデーション | 備考 |
|---|---|---|---|---|
| 表示月 | string | Yes | yyyy-MM形式 | SearchParams `?month=2026-04`。デフォルト当月 |
| カテゴリフィルタ | string | No | - | SearchParams `?category=` |
| Payment Methodフィルタ | string | No | - | SearchParams `?payment_method=` |
| Labelフィルタ | string | No | - | SearchParams `?label=` |
| 種別フィルタ | string | No | - | SearchParams `?type=`。inflow/outflow |
| 並び替え | string | No | effective_date_desc | SearchParams `?sort=`。effective_date_desc / effective_date_asc / value_desc / value_asc |
| Effective Date | date | - | - | 一覧の表示・ソート基準（effective_date） |
| Item Name | string | - | - | Itemの概要 |
| カテゴリ名 | string | - | - | 紐づくカテゴリの名称 |
| Payment Method名 | string | - | - | 紐づく支払い方法の名称（Mobileは2行目に表示、PCはカラム表示） |
| ステータス | enum | - | - | scheduled/settled。予定/済み の表示 |
| Value | integer | - | - | 符号付き表示。正=Inflow、負=Outflow |
| ページ番号 | integer | No | 1以上の整数 | SearchParams `?page=` |

### モーダル制御用SearchParams

| パラメータ | 用途 | 備考 |
|---|---|---|
| `?action=new` | Itemモーダル（新規登録モード）を開く | [+新規] ボタンで付与 |
| `?item=xxx` | Itemモーダル（閲覧モード）を開く | Item行タップで付与。xxxはitem ID |
| `?edit=xxx` | Itemモーダル（編集モード）を開く | 閲覧モードから [編集] ボタンで遷移 |
| `?date=yyyy-MM-dd` | 新規登録時のTransaction Dateプリセット | `?action=new&date=2026-04-01` の形式で使用 |

## 表示条件

- 認証済み + Project Dashboard選択済みのユーザーのみアクセス可能
- デフォルトは effective_date（Effective Date）の降順でソート。並び替えセレクトで変更可能
- ValueはInflow（正）を青系、Outflow（負）を赤系で色分け
- ステータスが cancelled のItemは打ち消し線 + グレー表示
- フィルタ条件はすべてSearchParamsで管理（URL共有可能）
- Itemが0件の場合は空状態ガイドを表示し、登録への導線を提供
- Mobileでは各行にItem Name・カテゴリ・Valueを1行目、ステータス・Payment Methodを2行目に表示
- モーダル用SearchParams（`?action=new`, `?item=xxx`, `?edit=xxx`）が存在する場合、該当モーダルを表示。一覧はモーダルの背後に表示される

## 操作（アクション）

- Item行タップ → SearchParamsに `?item=xxx` を追加 → Itemモーダル（閲覧モード）を開く
- [+] / [+ 新規] ボタンタップ → SearchParamsに `?action=new` を追加 → Itemモーダル（新規登録モード）を開く
- [一括] / [一括登録] ボタンタップ → item-bulk-new へページ遷移（情報量が多いため）
- 前月 [<] / 翌月 [>] ボタンタップ → SearchParams の month を +-1 して画面更新
- フィルタ（カテゴリ/Payment Method/Label/種別）変更 → SearchParams 更新で画面更新
- 並び替え変更 → SearchParams の sort を更新して画面更新
- ページネーション（前へ/次へ） → SearchParams の page を更新して画面更新
- 空状態の [+ 最初のItemを登録する] タップ → SearchParamsに `?action=new` を追加 → Itemモーダル（新規登録モード）を開く
- 下部タブバー / サイドバー → 各画面へ遷移（dashboard / calendar / item-list / settings）
- 下部タブバーの [+] → SearchParamsに `?action=new` を追加 → Itemモーダル（新規登録モード）を開く
