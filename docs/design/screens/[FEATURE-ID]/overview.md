# [FEATURE-ID] 画面一覧・遷移設計

## 画面一覧

| # | 画面名 | 画面ID | 概要 | 対応要件 |
|---|---|---|---|---|
| 1 | ログイン画面 | login | Firebase Auth によるログイン（メール/Google） | 4.1 |
| 1-2 | アカウント作成画面 | signup | Firebase Auth によるアカウント作成（メール/Google） | 4.1 |
| 2 | Project Dashboard選択 | project-select | 所属Project Dashboardの選択・新規作成。通常時はモーダル/ドロワー、初回のみフルページ | 2.1 |
| 3 | ホーム画面 | dashboard | 今月・来月のStatus Projection、年間のStatus Projection、チェック待ち件数のサマリー | 3.5 |
| 4 | カレンダー画面 | calendar | Effective DateベースでOutflow予定・Inflow予定を月次カレンダー上に俯瞰表示 | 3.4 |
| 5 | Item一覧画面 | item-list | Outflow・Inflowの一覧表示。期間・カテゴリ・Payment Method・Labelでフィルタ可能 | 3.4 |
| 6 | Itemフォーム（モーダル） | item | Itemの閲覧・登録・編集を統合したモーダルフォーム。閲覧/編集/新規登録の3モード切り替え | 3.1, 3.4 |
| 7 | 一括登録画面 | item-bulk-new | サブスク・固定費・ローン等の定期Outflowを複数月分一括登録（ページ遷移） | 3.1(定期Outflow) |
| 8 | シフト一覧画面 | shift-list | シフト予定の一覧表示。月単位のカレンダー/リスト切替。Inflow見込み合計表示 | 3.2 |
| 9 | シフトフォーム（モーダル） | shift | シフトの閲覧・登録・編集・キャンセル済み表示を統合したモーダルフォーム | 3.2 |
| 10 | シフト一括登録画面 | shift-bulk-new | 同一メンバーの複数日シフトをカレンダー選択で一括登録（ページ遷移） | 3.2 |
| 11 | カテゴリ管理画面 | category-list | Outflow/Inflowカテゴリの一覧・追加・編集・アーカイブ | 3.1(基本設定) |
| 11-2 | ItemLabel管理画面 | outflow-label-list | ItemLabelの一覧・追加・編集・アーカイブ | 2.1(ItemLabel) |
| 12 | 支払い方法管理画面 | payment-method-list | 支払い方法の一覧。モーダルで追加・編集 | 3.1 |
| 12-2 | 支払い方法フォーム（モーダル） | payment-method | 支払い方法の閲覧・登録・編集を統合したモーダルフォーム | 3.1 |
| 13 | 電子マネー履歴画面 | e-money-history | 電子マネーのチャージ・利用履歴とCurrent Status Balance表示 | 3.1 |
| 14 | アクティビティログ画面 | activity-log | Project Dashboard内の操作履歴を降順で一覧表示 | 3.3(ログ) |
| 15 | 設定画面 | settings | Project Dashboard設定タブ + 個人設定タブ。メンバー管理、勤務条件、テーマ等 | 2.1, 3.2, 3.6 |
| 16 | メンテナンス画面 | maintenance | システムメンテナンス中の案内表示（503） | 6 |

## Project Dashboardデザインシステム

全画面に共通適用する装飾ガイドライン。テーマ機能（フォント・カラー）とは独立したレイヤー。
→ [docs/design/components/project-design.md](../../components/project-design.md)

| 装飾 | 内容 |
|---|---|
| 罫線パターン背景 | コンテンツ領域にルーズリーフ風の薄い横罫線 |
| 付箋ラベル | Label分類・ステータス・カテゴリを付箋風のバッジで表示 |
| クレヨン下線 | セクションタイトルにクレヨン風の太め下線装飾 |
| カレンダー付箋 | カレンダー日付セル内のItemを付箋風に表示 |

## UI パターンの共通方針

### モーダル表示（登録・編集・詳細の統合）

- Item・シフト・支払い方法の詳細/登録/編集画面は**同一フォームコンポーネント**に統合する
- デフォルトは**閲覧モード**（全Activity ItemDisabled）、切り替えボタンで**編集モード**（全Activity Itemアクティブ）にトグル
- 新規登録は最初から**編集モード**
- **スマホ**: フルスクリーンモーダル
- **PC**: 中央オーバーレイモーダル（背景暗転）
- モーダル状態は **SearchParams** で管理し、URL共有・リロード復元を可能にする
- 一括登録等の情報量が多い画面は**ページ遷移**を許容する

### SearchParams によるモーダル制御

| SearchParam | 用途 | 例 |
|---|---|---|
| `?action=new` | 新規登録モーダルを開く | Item登録、シフト登録、支払い方法登録 |
| `?item={id}` | Item閲覧モーダルを開く | Item詳細の閲覧モード |
| `?edit={id}` | 編集モーダルを開く | Item・シフト・支払い方法の編集モード |
| `?shift={id}` | シフト閲覧モーダルを開く | シフト詳細の閲覧モード |
| `?pm={id}` | 支払い方法閲覧モーダルを開く | 支払い方法詳細の閲覧モード |

### Project Dashboard選択（モーダル/ドロワー）

- 独立したフルページ（`/projects`）は**初回ログイン時のみ**使用
- 通常時は PC: モーダルダイアログ、スマホ: ボトムシートドロワーで表示
- ヘッダーのProject System Nameタップ or 設定画面の'Project Dashboard切替'から起動

### 設定画面のタブ構造

- Project Dashboard設定タブ（`?tab=project`）: Project Dashboard情報、メンバー管理、勤務条件マスタ、メニュー
- 個人設定タブ（`?tab=personal`）: テーマ、アカウント（Project Dashboard切替・ログアウト）

### レスポンシブ設計

- デフォルト（〜767px）: スマホ
- `md`（768px〜）: タブレット
- `lg`（1024px〜）: PC
- ナビゲーション: スマホ=下部タブバー、PC=サイドバー

## 画面遷移図（Mermaid）

```mermaid
stateDiagram-v2
    [*] --> login
    login --> signup: アカウント作成へ
    signup --> login: ログインへ戻る
    login --> project_select_page: 認証成功（初回/複数Project Dashboard）
    login --> dashboard: 認証成功（単一Project Dashboard、自動選択）
    signup --> project_select_page: 作成成功（初回）
    project_select_page --> dashboard: Project Dashboard選択

    state "メイン画面群" as main {
        dashboard --> calendar: カレンダーへ
        dashboard --> item_list: Item一覧へ
        dashboard --> shift_list: シフト一覧へ

        calendar --> item_list: 日付のItemタップ（複数件時）

        item_list --> item_bulk_new: 一括登録（ページ遷移）

        shift_list --> shift_bulk_new: 一括登録（ページ遷移）
    }

    state "モーダル（一覧画面上で開く）" as modals {
        item_modal: Itemフォーム\n（閲覧/編集/新規）
        shift_modal: シフトフォーム\n（閲覧/編集/新規/キャンセル済み）
        pm_modal: 支払い方法フォーム\n（閲覧/編集/新規）
        project_modal: Project Dashboard選択\n（モーダル/ドロワー）
    }

    item_list --> item_modal: SearchParamsでモーダル起動
    calendar --> item_modal: 日付タップでモーダル起動
    dashboard --> item_modal: クイック登録

    shift_list --> shift_modal: SearchParamsでモーダル起動

    state "設定画面群" as settings_group {
        settings --> category_list: カテゴリ管理
        settings --> outflow_label_list: ItemLabel管理
        settings --> payment_method_list: 支払い方法管理
        settings --> activity_log: アクティビティログ

        payment_method_list --> pm_modal: SearchParamsでモーダル起動
        payment_method_list --> e_money_history: 電子マネー履歴
    }

    dashboard --> settings: 設定へ
    settings --> project_modal: Project Dashboard切替

    note right of maintenance
        MAINTENANCE_MODE=true 時に
        全画面からリダイレクト
    end note
```

## 遷移一覧

| 遷移元 | アクション | 遷移先 | 条件 |
|---|---|---|---|
| - | アプリアクセス | login | 未認証の場合 |
| login | アカウント作成はこちらタップ | signup | - |
| signup | ログインはこちらタップ | login | - |
| signup | 作成成功 | project-select（フルページ） | 初回ログイン |
| - | アプリアクセス | dashboard | 認証済み + Project Dashboard選択済みの場合 |
| - | アプリアクセス | maintenance | MAINTENANCE_MODE=true の場合 |
| login | 認証成功（初回/複数Project Dashboard） | project-select（フルページ） | 所属Project Dashboardが0件または複数で未選択の場合 |
| login | 認証成功（単一Project Dashboard） | dashboard | 所属Project Dashboardが1件の場合は自動選択 |
| project-select | Project Dashboard選択 | dashboard | - |
| dashboard | カレンダータブタップ | calendar | - |
| dashboard | Itemタブタップ | item-list | - |
| dashboard | シフトタブタップ（PCサイドバー） | shift-list | - |
| dashboard | クイック登録ボタン | item-list?action=new | Itemモーダル（新規登録）を開く |
| dashboard | 設定アイコンタップ | settings | - |
| dashboard | チェック待ちタップ | item-list?status=scheduled&before=today | フィルタ付きで一覧へ遷移 |
| dashboard | カテゴリ別Outflowタップ | item-list?category=xxx&month=当月 | ドリルダウン |
| calendar | 日付内Itemタップ（1件） | calendar?item=xxx | Itemモーダル（閲覧）を開く |
| calendar | 日付内Itemタップ（複数件） | item-list?date=xxx | 対象日の一覧へ遷移 |
| calendar | 日付の空白エリアタップ | calendar?action=new&date=xxx | Itemモーダル（新規登録）を開く |
| item-list | Item行タップ | item-list?item=xxx | Itemモーダル（閲覧）を開く |
| item-list | [+新規]ボタンタップ | item-list?action=new | Itemモーダル（新規登録）を開く |
| item-list | [一括]ボタンタップ | item-bulk-new | ページ遷移 |
| item-list（モーダル内） | [編集]ボタンタップ | item-list?edit=xxx | Itemモーダル（編集）に切り替え |
| item-bulk-new | 保存完了 | item-list | ページ遷移 |
| shift-list | シフト行タップ | shift-list?shift=xxx | シフトモーダル（閲覧）を開く |
| shift-list | [+登録]ボタンタップ | shift-list?action=new | シフトモーダル（新規登録）を開く |
| shift-list | [一括]ボタンタップ | shift-bulk-new | ページ遷移 |
| shift-list（モーダル内） | [編集]ボタンタップ | shift-list?edit=xxx | シフトモーダル（編集）に切り替え |
| shift-bulk-new | 保存完了 | shift-list | ページ遷移 |
| settings | カテゴリ管理タップ | category-list | - |
| settings | ItemLabel管理タップ | outflow-label-list | - |
| settings | 支払い方法管理タップ | payment-method-list | - |
| settings | アクティビティログタップ | activity-log | - |
| settings | Project Dashboard切替タップ | project-select（モーダル/ドロワー） | - |
| settings | ログアウトタップ | login | Firebase Auth サインアウト |
| payment-method-list | [+ 追加]ボタンタップ | payment-method-list?action=new | Payment Methodモーダル（新規登録）を開く |
| payment-method-list | [編集]ボタンタップ | payment-method-list?pm=xxx | Payment Methodモーダル（閲覧）を開く |
| payment-method-list | 電子マネー[履歴]タップ | e-money-history | ページ遷移 |

## ルーティング（Next.js App Router）

| パス | 画面ID | 画面名 | 備考 |
|---|---|---|---|
| `/login` | login | ログイン画面 | 未認証時のみアクセス可 |
| `/signup` | signup | アカウント作成画面 | 未認証時のみアクセス可 |
| `/projects` | project-select | Project Dashboard選択画面（フルページ） | 初回ログイン時のみ使用。通常時はモーダル/ドロワー |
| `/` | dashboard | ホーム画面 | 認証済み + Project Dashboard選択済み必須 |
| `/calendar` | calendar | カレンダー画面 | `?month=2026-04` でSearchParams指定。`?item={id}`, `?action=new&date=xxx` でモーダル起動 |
| `/items` | item-list | Item一覧画面 | `?month=&category=&payment_method=&label=&type=` でフィルタ。`?item={id}`, `?edit={id}`, `?action=new` でモーダル起動 |
| `/items/bulk/new` | item-bulk-new | 一括登録画面 | 情報量が多いためページ遷移 |
| `/shifts` | shift-list | シフト一覧画面 | `?month=2026-04` でSearchParams指定。`?shift={id}`, `?edit={id}`, `?action=new` でモーダル起動 |
| `/shifts/bulk/new` | shift-bulk-new | シフト一括登録画面 | 情報量が多いためページ遷移 |
| `/settings` | settings | 設定画面 | `?tab=project` / `?tab=personal` でタブ切り替え |
| `/settings/categories` | category-list | カテゴリ管理画面 | タブで inflow/outflow 切替（SearchParams） |
| `/settings/outflow-labels` | outflow-label-list | ItemLabel管理画面 | - |
| `/settings/payment-methods` | payment-method-list | 支払い方法管理画面 | `?action=new`, `?pm={id}`, `?edit={id}` でモーダル起動 |
| `/settings/payment-methods/[id]/history` | e-money-history | 電子マネー履歴画面 | 電子マネー種別のみ有効 |
| `/settings/activity-log` | activity-log | アクティビティログ画面 | ページネーション（SearchParams） |
| `/maintenance` | maintenance | メンテナンス画面 | ミドルウェアで強制リダイレクト |

### 廃止されたルート

| 旧パス | 理由 | 代替 |
|---|---|---|
| `/items/new` | モーダル化 | `/items?action=new` |
| `/items/[id]` | モーダル化 | `/items?item={id}` |
| `/items/[id]/edit` | モーダル化 | `/items?edit={id}` |
| `/shifts/new` | モーダル化 | `/shifts?action=new` |
| `/shifts/[id]/edit` | モーダル化 | `/shifts?edit={id}` |
| `/settings/payment-methods/new` | モーダル化 | `/settings/payment-methods?action=new` |
| `/settings/payment-methods/[id]/edit` | モーダル化 | `/settings/payment-methods?edit={id}` |

### ルーティング設計の補足

- **認証ガード**: `/login`、`/signup`、`/maintenance` 以外の全ルートは、Next.js Middleware にて Firebase Auth のトークン検証を行い、未認証時は `/login` へリダイレクトする。
- **Project Dashboardスコープ**: Project DashboardIDはHTTPヘッダー（またはCookie）で保持し、URLには含めない。`acts_as_tenant` によるバックエンド側のテナント制御と対応する。
- **SearchParams活用**: フィルタ条件・月選択・タブ状態・モーダル状態はすべてURLのSearchParamsで管理し、Server Component でのデータフェッチに活用する（frontend-guidelines 5. URL as Single Source of Truth に準拠）。
- **モーダルのSearchParams管理**: モーダルの開閉状態をSearchParamsで管理することで、URL共有・ブラウザバック・リロード復元を可能にする。モーダルを閉じる際はSearchParamsから該当パラメータを削除する。
- **Mobile-First ナビゲーション**: 下部タブバーに'ホーム''カレンダー''登録（FAB）''Item''設定'の5Activity Itemを配置。PC表示時はサイドバーナビゲーションに切り替え。
- **レスポンシブ**: デフォルト（〜767px）: スマホ、`md`（768px〜）: タブレット、`lg`（1024px〜）: PC。
