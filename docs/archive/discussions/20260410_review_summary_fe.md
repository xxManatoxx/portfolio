---
status: archived
---

# 20260410 FE レビューサマリー

FE（フロントエンド）に関するレビュー指摘を重要度順に整理したサマリーです。

**出典ドキュメント**:
- [FE 全体コードレビュー](20260410_fe_full_review.md)
- [GitHub Copilot フルレビュー](20260410_copilot_full_review.md)
- [エラーハンドリング基盤](20260410_error_handling_infra.md)

---

## 良い点

- ドメインロジックの純粋関数化（Humble Object パターンの模範適用）
- useEffect 回避（onChange ハンドラで連動実現）
- FormField コンポーネントによる模範的な WAI-ARIA 実装
- `any` 型ゼロ、`dangerouslySetInnerHTML` ゼロ
- i18n 設計（namespace 分割 + 型安全メッセージ定義）
- `getTodayJST()` で UTC ズレ問題回避
- Installment Allocation設計が'安全側に倒す'コア方針に合致

## ステータス管理

| ステータス | No | 説明 |
|---|---|---|
| resolved | FE-1 | proxy.ts → middleware.ts にリネーム。Next.js が自動認識する正規パスに配置 |
| resolved | FE-2 | ConfirmDialog コンポーネントを新規作成（WAI-ARIA alertdialog 対応・フォーカストラップ付き）。ItemForm/ItemModal の window.confirm を置換。i18n メッセージ追加 |
| resolved | FE-3 | 9ファイルで `import Link from 'next/link'` を `import { Link } from '@/i18n/navigation'` に置換 |
| resolved | FE-4 | 9ファイルで useRouter/usePathname のインポート元を `next/navigation` → `@/i18n/navigation` に変更。useSearchParams は next/navigation のまま維持 |
| resolved | FE-5 | BasicInfoSection, AdvancedOptionsSection から useGetApiV1* フック直接呼び出しを削除。ItemForm で一括取得し props で渡す構造に変更 |
| resolved | FE-6 | InstallmentSection の useGetApiV1PaymentMethods 重複呼び出しを削除。FE-5 と併せて ItemForm での一括取得に統合 |
| resolved | FE-7 | setTokenProvider をモジュールトップレベルから AuthProvider 内の useEffect に移動 |
| resolved | FE-8 | web/src/test/mockUser.ts にモックユーザーファクトリ（createMockUser）を作成。`as User` 型アサーションを解消 |
| resolved | FE-9 | ThemeProvider を useSyncExternalStore で実装し直し。SSR/クライアントの初期値一致でハイドレーションミスマッチ解消 |
| resolved | FE-10 | useItemFormSync（11箇所）, useInstallmentCalc（1箇所）の全 setValue に `{ shouldDirty: true }` を付与 |
| resolved | FE-11 | zodResolver の型アサーションは superRefine+default による input/output 型分岐が原因。型アサーション維持+理由コメント明記 |
| resolved | FE-12 | ENTRY_TYPE_LABELS, ENTRY_STATUS_LABELS, METHOD_TYPE_LABELS, ENTRY_SORT_LABELS を i18n メッセージキーに置換。items.json (ja/en) にキー追加 |
| resolved | FE-13 | aggregateCategoryOutflows の 'その他' を定数キー `__other__` に変更。呼び出し元 CategoryOutflowChart で翻訳表示 |
| resolved | FE-14 | ProjectNameSection に initialName props を追加。親 ProjectSettingsTab から API 取得したProject System Nameを渡す形に変更 |
| resolved | FE-15 | resolveModalState を web/src/lib/resolveModalState.ts に共通ユーティリティとして切り出し。テスト7件追加 |
| resolved | FE-16 | SettingsContent に role="tabpanel", aria-controls, aria-labelledby を追加。tab/tabpanel の双方向紐づけ完了 |
| resolved | FE-17 | MemberListSection, WorkContractSection のモーダルに aria-labelledby、label/input の htmlFor/id 紐づけ、エラーメッセージに role="alert" を追加 |
| resolved | FE-18 | ProjectNameSection の input に aria-invalid, aria-describedby を追加。エラーメッセージに id, role="alert" を追加 |
| resolved | FE-19 | Button コンポーネントを ButtonHTMLAttributes extends + spread props に拡張 |
| resolved | FE-20 | Button.test.tsx を getByRole + 振る舞いベースの検証に全面書き換え。CSS クラスアサーション削除 |
| resolved | FE-21 | layout.tsx の静的 metadata を generateMetadata + getTranslations に変更。common.json に metadata キー追加 |
| resolved | FE-22 | InstallmentSection の Controller 内 parseInt を parseIntOrUndefined ヘルパーに抽出。Controller は空入力→undefined 要件のため維持 |
| resolved | FE-23 | effectiveMonth の `% 12` を `((m % 12) + 12) % 12` に変更。負の余り防御 |
| resolved | FE-24 | theme-preview/page.tsx（511行）を7ファイルに分割。page.tsx は77行に縮小 |
| resolved | FE-25 | ItemModal.stories に ApiError ストーリー追加。既存ストーリーを MSW ハンドラ方式（parameters.msw.handlers）に移行。msw-storybook-addon を devDependency に追加 |
| resolved | FE-26 | useItemFormSync の onItemDateChange にInstitutional Card以外の連動追加。Transaction Date変更時に effective_date = item_date を設定。テスト4件追加 |
| resolved | FE-27 | 調査の結果、project 選択のステート管理が未実装のため、現時点では実装不可。設計検討課題として記録 |
| resolved | FE-28 | `parseEnum` ユーティリティを新規作成。ItemListContent の型アサーション3箇所を安全なパースに置換。テスト9件追加 |
| resolved | FE-29 | ModalShell 共通コンポーネントを新規作成（WAI-ARIA dialog 対応）。ItemCreateModal/ItemModal/MemberListSection/WorkContractSection をリファクタリング。テスト10件追加 |
| resolved | FE-30 | ItemListContent テスト2件（データあり/0件）、SettingsContent テスト2件（デフォルト表示/タブ切替）を追加 |
| resolved | FE-31 | getTodayJST のエッジケーステスト4件追加（JST 0:00, 8:59, 9:00, 日中）。vi.useFakeTimers() で時刻固定 |
| resolved | FE-32 | MSW ハンドラに POST/PATCH/DELETE（item_groups）を追加。ItemGroupResponse 型でレスポンス定義 |
| resolved | FE-33 | `@typescript-eslint/no-explicit-any: "error"` を ESLint flat config に追加。既存違反ゼロ |
| resolved | FE-34 | Sidebar/BottomNav の `href="?action=new"` を `usePathname()` + 明示的パスに変更 |
| resolved | FE-35 | FE フォームスキーマと API スキーマの分離は意図的設計。buildItemPayload がブリッジ。追加ツール不要と判断 |

## 🔴 必須

| # | 出典 | 指摘 | 対応方針 |
|---|------|------|----------|
| FE-1 | FE#1 | **proxy.ts → middleware.ts リネーム** | ファイル名変更。i18n ルーティング動作確認 |
| FE-2 | FE#2 | **window.confirm の排除** | カスタム確認ダイアログ（モーダル）に置換 |
| FE-3 | FE#3 | **next/link の直接使用（9ファイル）** | `@/i18n/navigation` の Link に一括置換 |
| FE-4 | FE#4 | **next/navigation の直接使用（9ファイル）** | `@/i18n/navigation` の useRouter/usePathname に置換 |
| FE-5 | FE#5 | **Client Component でのマスタデータ取得** | Server Component で取得し props で渡す |
| FE-6 | FE#6 | **PaymentMethods の二重取得** | 親コンポーネントで一度だけ取得し props で渡す |

## 🟡 推奨

| # | 出典 | 指摘 | 対応方針 |
|---|------|------|----------|
| FE-7 | FE#7 | AuthProvider の初期化順序 | setTokenProvider を Provider 内部 or エフェクト内に移動 |
| FE-8 | FE#8 | AuthProvider のモック型アサーション | テスト用モックユーザーファクトリ作成 |
| FE-9 | FE#9 | ThemeProvider のハイドレーションミスマッチ | useEffect or useSyncExternalStore で初期化 |
| FE-10 | FE#10 | setValue に shouldDirty: true 未指定 | 全箇所に `{ shouldDirty: true }` を付与 |
| FE-11 | FE#11 | useItemFormState の型アサーション | zodResolver のジェネリクス型引数を正しく指定 |
| FE-12 | FE#12 | 日本語ハードコード文字列（LABELS 系） | `t()` 経由の翻訳メッセージに置換 |
| FE-13 | FE#13 | aggregateCategoryOutflows の 'その他' ハードコード | 翻訳キー使用 or 呼び出し元で翻訳 |
| FE-14 | FE#14 | ProjectNameSection 初期値ハードコード | API から取得した現在のProject System Nameを使用 |
| FE-15 | FE#15 | resolveModalState の重複 | 共通ユーティリティに切り出し |
| FE-16 | FE#16 | SettingsContent の Tab WAI-ARIA 不足 | role="tabpanel" / aria-controls / aria-labelledby 追加 |
| FE-17 | FE#17 | Settings 系モーダルの WAI-ARIA 不足 | label/input 紐づけ、aria-live、aria-label 追加 |
| FE-18 | FE#18 | ProjectNameSection の input WAI-ARIA 不足 | aria-invalid / aria-describedby 追加 |
| FE-19 | FE#19 | Button コンポーネントの汎用性不足 | ButtonHTMLAttributes を extends + spread props |
| FE-20 | FE#20 | Button.test.tsx の実装詳細結合 | getByRole + 振る舞いベースの検証に変更 |
| FE-21 | FE#21 | metadata の description ハードコード | generateMetadata + getTranslations で動的設定 |
| FE-22 | FE#22 | InstallmentSection の手動 parseInt | valueAsNumber に置換 |
| FE-23 | FE#23 | effectiveMonth の負の余り | `((m % 12) + 12) % 12` で防御 |
| FE-24 | FE#24 | theme-preview の巨大ファイル（511行） | コンポーネント・モックデータをInstallment |
| FE-25 | FE#25 | ItemModal.stories のエラー状態欠如 | エラー状態ストーリー追加 + MSW ハンドラ方式に移行 |
| FE-26 | FE#26 | useItemFormSync のInstitutional Card以外の連動不足 | Transaction Date変更時に effective_date を連動 |
| FE-27 | Copilot#6 | X-Project-Id ヘッダーの自動付与 | customFetch に projectIdProvider 追加を検討 |

## 🔵 任意

| # | 出典 | 指摘 | 対応方針 |
|---|------|------|----------|
| FE-28 | FE#27 | searchParams の型アサーション | パースユーティリティで安全化 |
| FE-29 | FE#28 | モーダル構造の重複 | 共通モーダルシェルコンポーネント作成 |
| FE-30 | FE#29 | item-list / settings のコンポーネントテスト欠如 | MSW 統合テスト追加 |
| FE-31 | FE#30 | getTodayJST のテスト欠如 | vi.useFakeTimers() でエッジケース検証 |
| FE-32 | FE#31 | MSW ハンドラの網羅性不足 | POST/PATCH/DELETE ハンドラ追加 |
| FE-33 | FE#32 | ESLint で no-explicit-any 未明示 | `@typescript-eslint/no-explicit-any: "error"` 追加 |
| FE-34 | FE#33 | Sidebar/BottomNav の相対リンク | 明示的パス + クエリパラメータに変更 |
| FE-35 | Copilot#7 | FE フォームスキーマと API スキーマの乖離 | 整合の仕組みの要否を検討 |

## FE エラーハンドリング基盤（共通課題）

[エラーハンドリング基盤](20260410_error_handling_infra.md) から FE に関わる未決定事項。

| # | 議題 | 検討ポイント |
|---|------|-------------|
| EH-3 | ApiError クラス導入 | レスポンスボディ保持 + エラー型設計。配置場所は api-contract が妥当 |
| EH-4 | 401 自動リトライの実装場所 | custom-fetch 内で完結が推奨（React Query グローバルハンドラは二重 toast リスク） |
| EH-5 | Error Boundary / useApiError フック | useApiError は YAGNI。error.tsx は最終防衛線として検討 |

## 統計

| 🔴 必須 | 🟡 推奨 | 🔵 任意 | 合計 |
|---------|---------|---------|------|
| 6 | 21 | 8 | **35** |

---

最終更新日: 2026-04-10
