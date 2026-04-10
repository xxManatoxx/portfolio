---
status: archived( 全体まとめたため )
review_type: code
---

# 20260410_FE 全体コードレビュー

本ドキュメントは、web/ 配下の FE 実装全体（features 層・共通基盤層）のコードレビュー記録です。

---

## 対象

- **種別**: code
- **対象リンク**: [web/](../../web/)
- **レビュアー**: reviewer-frontend (x2: features 層 / 共通基盤層)
- **レビュー日**: 2026-04-10

---

## 総合判定

| 判定 | 説明 |
|------|------|
| ✅ Approve | 指摘なし、またはすべて軽微 |
| ⚠️ Request Changes | 必須対応あり（マージ・採用前に修正が必要） |
| 💬 Comment | 任意対応（修正は必須ではないが改善余地あり） |

**判定**: ⚠️ Request Changes

**総評**:
全体として良い設計。ドメインロジックの純粋関数化、useEffect 回避の onChange ハンドラ方式、FormField による WAI-ARIA 一括提供、any 型ゼロ・dangerouslySetInnerHTML ゼロなどは高く評価できる。一方、middleware.ts の配置ミス（i18n ルーティング全体に影響）、next/link・next/navigation の直接使用（9ファイル）、window.confirm の使用、Client Component でのマスタデータ取得など、ルーティング・設計規約に反する必須対応が複数ある。

---

## 良い点

- **ドメインロジックの純粋関数化**: `calcInstallment`, `buildItemPayload`, `calculateEffectiveDate`, `aggregateCategoryOutflows` 等が全て純粋関数として切り出されており、テスタビリティが高い。Humble Object パターンの模範的な適用
- **useEffect 回避**: `useItemFormSync` がフォーム値の連動を onChange ハンドラで実現。コメントにも方針が明記
- **FormField コンポーネント**: render props パターンで `aria-invalid`, `aria-describedby`, `htmlFor`/`id` 紐づけ、`aria-live="polite"` を一括提供する模範的な WAI-ARIA 実装
- **型安全性**: features 全体で `any` 型の使用がゼロ。Zod スキーマからの型推論が一貫して活用
- **XSS リスクなし**: `dangerouslySetInnerHTML` ゼロ、`alert()` 直接使用ゼロ
- **i18n 設計**: namespace 分割（common/dashboard/items/settings）、`global.d.ts` での型安全なメッセージ定義
- **日付処理**: `getTodayJST()` で JST 対応。`new Date().toISOString()` の UTC ズレ問題を回避
- **認証ガード**: Route Groups による認証制御の一元管理。`loading || !user` でのフラッシュ防止
- **ESLint**: `react-hooks/exhaustive-deps` と `jsx-a11y` を `"error"` に昇格
- **Installment Allocation設計**: 端数を第1回に加算（早期に多く引き落とす）。'安全側に倒す'コア方針に合致

---

## 指摘一覧

**カラム定義**:
- `対応済`: コードまたは設計への反映完了で `[x]` にする
- `重要度`: 🔴 必須 / 🟡 推奨 / 🔵 任意
- `#`: 指摘番号

| 対応済 | # | 重要度 | 指摘タイトル | 対応方針 |
|:------:|---|:------:|------------|---------|
| [ ] | 1 | 🔴 | proxy.ts → middleware.ts リネーム | ファイル名を `middleware.ts` に変更。i18n ルーティング動作確認 |
| [ ] | 2 | 🔴 | window.confirm の排除 | カスタム確認ダイアログ（モーダル）に置き換え |
| [ ] | 3 | 🔴 | next/link の直接使用（9ファイル） | `@/i18n/navigation` の `Link` に一括置換 |
| [ ] | 4 | 🔴 | next/navigation の直接使用（9ファイル） | `@/i18n/navigation` の `useRouter`/`usePathname` に一括置換 |
| [ ] | 5 | 🔴 | Client Component でのマスタデータ取得 | Server Component で取得し props で渡す |
| [ ] | 6 | 🔴 | PaymentMethods の二重取得 | InstallmentSection の直接呼び出しを削除。親から props で渡す |
| [ ] | 7 | 🟡 | AuthProvider の初期化順序 | `setTokenProvider` を Provider 内部またはエフェクト内に移動 |
| [ ] | 8 | 🟡 | AuthProvider のモック型アサーション | テスト用モックユーザーファクトリを作成 |
| [ ] | 9 | 🟡 | ThemeProvider のハイドレーションミスマッチ | `useEffect` または `useSyncExternalStore` で初期化 |
| [ ] | 10 | 🟡 | setValue に shouldDirty: true 未指定 | `useItemFormSync` / `useInstallmentCalc` 全箇所に追加 |
| [ ] | 11 | 🟡 | useItemFormState の型アサーション | `as Resolver<ItemFormValues>` の根本原因を調査・解消 |
| [ ] | 12 | 🟡 | 日本語ハードコード文字列（LABELS 系） | `t()` 経由の翻訳メッセージに置き換え |
| [ ] | 13 | 🟡 | aggregateCategoryOutflows の 'その他' ハードコード | 翻訳キーまたは呼び出し元で翻訳 |
| [ ] | 14 | 🟡 | ProjectNameSection 初期値ハードコード | API から取得した現在のProject System Nameを使用 |
| [ ] | 15 | 🟡 | resolveModalState の重複 | 共通ユーティリティとして1箇所に切り出し |
| [ ] | 16 | 🟡 | SettingsContent の Tab WAI-ARIA 不足 | `role="tabpanel"` / `aria-controls` / `aria-labelledby` を追加 |
| [ ] | 17 | 🟡 | Settings 系モーダルの WAI-ARIA 不足 | label/input 紐づけ、aria-live、aria-label を追加 |
| [ ] | 18 | 🟡 | ProjectNameSection の input WAI-ARIA 不足 | `aria-invalid` / `aria-describedby` を追加 |
| [ ] | 19 | 🟡 | Button コンポーネントの汎用性不足 | `ButtonHTMLAttributes` を受け取れるよう拡張 |
| [ ] | 20 | 🟡 | Button.test.tsx の実装詳細結合 | CSS クラスではなく `getByRole` + 振る舞いで検証 |
| [ ] | 21 | 🟡 | metadata の description ハードコード | `generateMetadata` + `getTranslations` で動的設定 |
| [ ] | 22 | 🟡 | InstallmentSection の手動 parseInt | `valueAsNumber` に置き換え |
| [ ] | 23 | 🟡 | effectiveMonth の負の余り | `((m % 12) + 12) % 12` で防御 |
| [ ] | 24 | 🟡 | theme-preview の巨大ファイル | コンポーネント・モックデータを分割 |
| [ ] | 25 | 🟡 | ItemModal.stories のエラー状態欠如 | エラー状態のストーリー追加。MSW ハンドラ方式に移行 |
| [ ] | 26 | 🟡 | useItemFormSync のInstitutional Card以外の連動不足 | Transaction Date変更時に effective_date を連動させる |
| [ ] | 27 | 🔵 | searchParams の型アサーション | パースユーティリティで安全化 |
| [ ] | 28 | 🔵 | モーダル構造の重複 | ItemCreateModal / ItemModal の共通シェル化 |
| [ ] | 29 | 🔵 | item-list / settings のコンポーネントテスト欠如 | MSW 統合テストを追加 |
| [ ] | 30 | 🔵 | getTodayJST のテスト欠如 | `vi.useFakeTimers()` で JST 0-8時台のエッジケース検証 |
| [ ] | 31 | 🔵 | MSW ハンドラの網羅性不足 | POST/PATCH/DELETE ハンドラを追加 |
| [ ] | 32 | 🔵 | ESLint で no-explicit-any 未明示 | `@typescript-eslint/no-explicit-any: "error"` を追加 |
| [ ] | 33 | 🔵 | Sidebar/BottomNav の相対リンク | `href="?action=new"` を明示的パスに変更 |

---

## 指摘詳細

### 1. proxy.ts → middleware.ts リネーム

- **重要度**: 🔴 必須
- **箇所**: `web/src/proxy.ts`
- **指摘内容**:
  ミドルウェアファイルが `proxy.ts` に配置されている。Next.js App Router は `src/middleware.ts` のみを自動認識するため、next-intl のルーティングミドルウェアが**動作していない可能性**がある。
- **改善案**:
  ファイル名を `middleware.ts` にリネームし、i18n ルーティングの動作確認を実施する。
- **対応内容**:（対応後に記入）

### 2. window.confirm の排除

- **重要度**: 🔴 必須
- **箇所**: `web/src/features/items/components/ItemForm/index.tsx:45`, `web/src/features/items/components/ItemModal.tsx:72`
- **指摘内容**:
  `window.confirm()` を使用している。`ui-text.md` で `alert()` / `window.confirm()` は禁止されている。ブラウザネイティブのダイアログはスタイリング不可で、アプリの UX と一貫性がない。
- **改善案**:
  カスタムの確認ダイアログ（モーダルコンポーネント）に置き換える。削除確認・未保存破棄確認の2パターンを共通コンポーネントとして作成。
- **対応内容**:（対応後に記入）

### 3. next/link の直接使用（9ファイル）

- **重要度**: 🔴 必須
- **箇所**: `ItemListContent.tsx:5`, `ItemRow.tsx:5`, `ItemListEmptyState.tsx:3`, `SettingsMenuSection.tsx:3`, `PendingCheckCard.tsx:3`, `EmptyState.tsx:3`, `Header.tsx:3`, `Sidebar.tsx:3`, `BottomNav.tsx:3`
- **指摘内容**:
  `next/link` の `Link` を直接インポートしている。規約では `@/i18n/navigation` の `Link` を使用すると規定されており、直接使用すると i18n ルーティングのロケールプレフィックスが付与されない。
- **改善案**:
  全9ファイルで `import Link from 'next/link'` を `import { Link } from '@/i18n/navigation'` に一括置換する。
- **対応内容**:（対応後に記入）

### 4. next/navigation の直接使用（9ファイル）

- **重要度**: 🔴 必須
- **箇所**: `ItemModal.tsx:4`, `ItemCreateModal.tsx:3`, `MonthNavigator.tsx:3`, `SortSelect.tsx:4`, `FilterBar.tsx:4`, `ItemRow.tsx:6`, `Pagination.tsx:3`, `SettingsContent.tsx:3`, `AccountSection.tsx:4`
- **指摘内容**:
  `useRouter` / `usePathname` を `next/navigation` から直接インポートしている。`@/i18n/navigation` 版を使うべき。`useSearchParams` は next-intl から提供されないので `next/navigation` のままで可。
- **改善案**:
  `useRouter` と `usePathname` を `@/i18n/navigation` からのインポートに置換する。
- **対応内容**:（対応後に記入）

### 5. Client Component でのマスタデータ取得

- **重要度**: 🔴 必須
- **箇所**: `web/src/features/items/components/ItemForm/BasicInfoSection.tsx:31-32`, `AdvancedOptionsSection.tsx:28-29`
- **指摘内容**:
  Client Component 内で `useGetApiV1Categories()` / `useGetApiV1PaymentMethods()` / `useGetApiV1Members()` / `useGetApiV1OutflowLabels()` を使ってマスタデータを取得している。規約'Server Component でのデータ取得を優先''Client Component の useEffect でのフェッチは避ける'に反する。
- **改善案**:
  マスタデータは Server Component（親ページや親レイアウト）で取得し、props で各 Client Component に渡す。
- **対応内容**:（対応後に記入）

### 6. PaymentMethods の二重取得

- **重要度**: 🔴 必須
- **箇所**: `web/src/features/items/components/ItemForm/InstallmentSection.tsx:28-29`
- **指摘内容**:
  `InstallmentSection` で `useGetApiV1PaymentMethods()` を再度呼び出している。`BasicInfoSection` でも同一フックを呼んでおり、同じデータの二重取得になっている。
- **改善案**:
  親コンポーネント（`ItemForm/index.tsx`）で一度だけ取得し、props で渡す。#5 の対応と併せて実施。
- **対応内容**:（対応後に記入）

### 7. AuthProvider の初期化順序

- **重要度**: 🟡 推奨
- **箇所**: `web/src/components/providers/AuthProvider.tsx:21-26`
- **指摘内容**:
  `setTokenProvider` がモジュールトップレベルで実行されている。Provider コンポーネントのマウント前に実行されるため、Firebase Auth の初期化タイミングによっては `auth.currentUser` が `null` を返し、認証済みリクエストが失敗する可能性がある。
- **改善案**:
  `setTokenProvider` を Provider 内部のエフェクト内で呼び出す。
- **対応内容**:（対応後に記入）

### 8. AuthProvider のモック型アサーション

- **重要度**: 🟡 推奨
- **箇所**: `web/src/components/providers/AuthProvider.tsx:48`
- **指摘内容**:
  `{ uid: 'mock-user' } as User` と型アサーションを使用。`User` インターフェースの他のプロパティ（`email`, `getIdToken` 等）が未定義のため、ダウンストリームでランタイムエラーを起こす可能性がある。
- **改善案**:
  テスト用のモックユーザーファクトリを作成し、最低限必要なプロパティを満たすモックオブジェクトを提供する。
- **対応内容**:（対応後に記入）

### 9. ThemeProvider のハイドレーションミスマッチ

- **重要度**: 🟡 推奨
- **箇所**: `web/src/components/providers/ThemeProvider.tsx:17-21`
- **指摘内容**:
  `getInitialTheme()` が `useState` の初期値関数として呼ばれているが、SSR 時はサーバー側が `DEFAULT_THEME`、クライアント側が `localStorage` の値となり、ハイドレーションミスマッチが発生する。
- **改善案**:
  `useEffect` で初期化するか、`useSyncExternalStore` を使用してハイドレーション安全にする。
- **対応内容**:（対応後に記入）

### 10. setValue に shouldDirty: true 未指定

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/items/hooks/useItemFormSync.ts:24-28,42,57,58`, `web/src/features/items/hooks/useInstallmentCalc.ts:53-55`
- **指摘内容**:
  `setValue` の全箇所で `shouldDirty: true` が指定されていない。フォームの dirty 状態が正しく追跡されず、未保存変更の検知（`isDirty` チェック）に不整合が生じる。
- **改善案**:
  プログラム的に値を変更する `setValue` 呼び出しには `{ shouldDirty: true }` を付与する。
- **対応内容**:（対応後に記入）

### 11. useItemFormState の型アサーション

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/items/hooks/useItemFormState.ts:33`
- **指摘内容**:
  `as Resolver<ItemFormValues>` という型アサーションが使われている。zodResolver の戻り値型が合わない場合の回避策と思われるが、型アサーションの乱用。
- **改善案**:
  zodResolver のジェネリクス型引数を正しく指定するか、型互換性の根本原因を調査して解消する。
- **対応内容**:（対応後に記入）

### 12. 日本語ハードコード文字列（LABELS 系）

- **重要度**: 🟡 推奨
- **箇所**: `BasicInfoSection.tsx:74,98,152`, `ItemRow.tsx:34`, `FilterBar.tsx:44`, `ItemListContent.tsx:99`
- **指摘内容**:
  `ENTRY_TYPE_LABELS`, `ENTRY_STATUS_LABELS`, `METHOD_TYPE_LABELS`, `ENTRY_SORT_LABELS` を API パッケージから直接インポートして日本語ハードコード文字列を使用している。規約'UI テキストのハードコード禁止''next-intl を使用'に反する。
- **改善案**:
  翻訳メッセージファイルにラベル定義を移し、`t()` 経由で取得する。
- **対応内容**:（対応後に記入）

### 13. aggregateCategoryOutflows の 'その他' ハードコード

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/dashboard/utils/aggregateCategoryOutflows.ts:19`
- **指摘内容**:
  `'その他'` が日本語ハードコードされており、多言語対応時に翻訳されない。
- **改善案**:
  翻訳キーを使用するか、呼び出し元で翻訳して渡す。
- **対応内容**:（対応後に記入）

### 14. ProjectNameSection 初期値ハードコード

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/settings/components/ProjectSettingsTab/ProjectNameSection.tsx:27`
- **指摘内容**:
  `const [currentName, setCurrentName] = useState('Project Dashboard')` でProject System Nameの初期値がハードコード。実際のProject System Nameと乖離する。
- **改善案**:
  API から取得した現在のProject System Nameを初期値として使用する。
- **対応内容**:（対応後に記入）

### 15. resolveModalState の重複

- **重要度**: 🟡 推奨
- **箇所**: `web/src/app/[locale]/(private)/page.tsx:13-29`, `web/src/app/[locale]/(private)/items/page.tsx:26-42`
- **指摘内容**:
  `resolveModalState` 関数が2ファイルで完全に重複している。
- **改善案**:
  共通ユーティリティ関数として1箇所に切り出す。
- **対応内容**:（対応後に記入）

### 16. SettingsContent の Tab WAI-ARIA 不足

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/settings/components/SettingsContent.tsx:81-92`
- **指摘内容**:
  `role="tab"` に対応する `role="tabpanel"` がコンテンツ側に設定されていない。WAI-ARIA Tabs パターンでは tab と tabpanel の紐づけ（`id` / `aria-controls` / `aria-labelledby`）が必要。
- **改善案**:
  コンテンツ側に `role="tabpanel"` を追加し、`aria-controls` / `aria-labelledby` で紐づける。
- **対応内容**:（対応後に記入）

### 17. Settings 系モーダルの WAI-ARIA 不足

- **重要度**: 🟡 推奨
- **箇所**: `MemberListSection.tsx:119-156,230`, `WorkContractSection.tsx:160-243`
- **指摘内容**:
  フォームの `<label>` と `<input>` に `htmlFor`/`id` の紐づけなし。エラーメッセージに `aria-live` / `role="alert"` なし。モーダルに `aria-label` / `aria-labelledby` なし。
- **改善案**:
  `FormField` コンポーネントを活用するか、手動で `htmlFor`/`id`、`aria-live`、`aria-label` を追加する。
- **対応内容**:（対応後に記入）

### 18. ProjectNameSection の input WAI-ARIA 不足

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/settings/components/ProjectSettingsTab/ProjectNameSection.tsx:62-63,98-99`
- **指摘内容**:
  `<input>` に `aria-invalid` と `aria-describedby` が付与されていない。エラーメッセージの `<p>` に `role="alert"` や `aria-live` もない。
- **改善案**:
  `FormField` コンポーネントを使用するか、手動で属性を追加する。
- **対応内容**:（対応後に記入）

### 19. Button コンポーネントの汎用性不足

- **重要度**: 🟡 推奨
- **箇所**: `web/src/components/ui/Button.tsx:1-23`
- **指摘内容**:
  `disabled`, `type`, `aria-label` 等の基本的な HTML button 属性の透過（spread props）がない。`label` prop のみの設計では、アイコンボタンで `aria-label` を指定できない。
- **改善案**:
  `ButtonHTMLAttributes<HTMLButtonElement>` を extends し、spread props で属性を透過させる。
- **対応内容**:（対応後に記入）

### 20. Button.test.tsx の実装詳細結合

- **重要度**: 🟡 推奨
- **箇所**: `web/src/components/ui/Button.test.tsx:7-15`
- **指摘内容**:
  `getByText` で要素取得し、`toHaveClass('bg-blue-600')` で CSS クラス名をアサーション。実装詳細への結合であり、Tailwind のクラス名変更でテストが壊れる。
- **改善案**:
  `getByRole('button', { name: '...' })` で要素取得し、振る舞いベースの検証に変更する。
- **対応内容**:（対応後に記入）

### 21. metadata の description ハードコード

- **重要度**: 🟡 推奨
- **箇所**: `web/src/app/[locale]/layout.tsx:14-17`
- **指摘内容**:
  `title` と `description` がハードコードされている。`description: "Next Generation Organization Resource Plan Management"` はプロダクトコンセプト（'[プロジェクト名]'）と乖離。
- **改善案**:
  `generateMetadata` で `getTranslations` を使って動的に設定する。
- **対応内容**:（対応後に記入）

### 22. InstallmentSection の手動 parseInt

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/items/components/ItemForm/InstallmentSection.tsx:98-121,144-174`
- **指摘内容**:
  `Controller` + 手動 `parseInt` で数値変換している。`parseInt` で `NaN` → `undefined` に変換するパターンは冗長。
- **改善案**:
  `register('value', { valueAsNumber: true })` を使い、react-hook-form の型安全な数値処理に委ねる。
- **対応内容**:（対応後に記入）

### 23. effectiveMonth の負の余り

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/items/hooks/useEffectiveDateCalculation.ts:40-41`
- **指摘内容**:
  JavaScript の `%` 演算子は負の余りを返す（例: `-1 % 12` → `-1`）。現実的に発生しにくいが、防御的コーディングとして修正すべき。
- **改善案**:
  `((effectiveMonth % 12) + 12) % 12` に変更する。
- **対応内容**:（対応後に記入）

### 24. theme-preview の巨大ファイル

- **重要度**: 🟡 推奨
- **箇所**: `web/src/app/[locale]/(public)/theme-preview/page.tsx`（511行）
- **指摘内容**:
  1ファイル 511行、5つのコンポーネントと大量のモックデータが混在。単一責任原則に反する。
- **改善案**:
  `MobileDashboard`, `PCDashboard`, `DesignElementsCatalog` 等を別ファイルに分割。モックデータも定数ファイルに切り出す。
- **対応内容**:（対応後に記入）

### 25. ItemModal.stories のエラー状態欠如

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/items/components/ItemModal.stories.tsx`
- **指摘内容**:
  エラー状態のストーリーがない（規約'正常・空・エラーの3状態をカバー'に不足）。`withQueryData` デコレータで QueryClient に直接データ注入しており、MSW ハンドラ方式の方が規約に沿う。
- **改善案**:
  エラー状態のストーリーを追加し、`parameters.msw.handlers` で API モックを設定する方式に移行する。
- **対応内容**:（対応後に記入）

### 26. useItemFormSync のInstitutional Card以外の連動不足

- **重要度**: 🟡 推奨
- **箇所**: `web/src/features/items/hooks/useItemFormSync.ts:73`
- **指摘内容**:
  `onItemDateChange` でInstitutional Card以外のPayment Method（現金・Payment Methodなし等）の場合に `effective_date` を `item_date` に更新する処理がない。Transaction Date変更がEffective Dateに連動しない。
- **改善案**:
  Payment Methodが credit_card 以外の場合、`effective_date = item_date` を設定するロジックを追加する。
- **対応内容**:（対応後に記入）

### 27. searchParams の型アサーション

- **重要度**: 🔵 任意
- **箇所**: `web/src/features/item-list/components/ItemListContent.tsx:53-54`
- **指摘内容**:
  `itemType as GetApiV1ItemsParams['item_type']` と `sort as ItemSort` で型アサーションを使用。不正な値の場合にランタイムエラーの可能性。
- **改善案**:
  searchParams の値を安全にパースする共通ユーティリティを作成し、不正な値は fallback する。
- **対応内容**:（対応後に記入）

### 28. モーダル構造の重複

- **重要度**: 🔵 任意
- **箇所**: `ItemCreateModal.tsx`, `ItemModal.tsx`, `MemberListSection.tsx`, `WorkContractSection.tsx`
- **指摘内容**:
  モーダルの構造（バックドロップ、ダイアログコンテナ、ヘッダー）が複数ファイルで重複。
- **改善案**:
  共通のモーダルシェルコンポーネントを作成し、DRY を改善する。
- **対応内容**:（対応後に記入）

### 29. item-list / settings のコンポーネントテスト欠如

- **重要度**: 🔵 任意
- **箇所**: `web/src/features/item-list/`, `web/src/features/settings/`
- **指摘内容**:
  `DashboardContent` には MSW 統合テストがあるが、`ItemListContent` と Settings 系にはコンポーネントテストが存在しない。
- **改善案**:
  主要なドメインコンポーネントに対し MSW 統合テストを追加する。
- **対応内容**:（対応後に記入）

### 30. getTodayJST のテスト欠如

- **重要度**: 🔵 任意
- **箇所**: `web/src/lib/date.test.ts`
- **指摘内容**:
  `getTodayJST()` のテストが存在しない。JST 0-8時台（UTC で前日に当たる時間帯）のエッジケース検証が重要。
- **改善案**:
  `vi.useFakeTimers()` で時刻を固定したテストを追加する。
- **対応内容**:（対応後に記入）

### 31. MSW ハンドラの網羅性不足

- **重要度**: 🔵 任意
- **箇所**: `web/src/mocks/handlers/items.ts`
- **指摘内容**:
  エントリ一覧の GET ハンドラのみ。POST/PATCH/DELETE のハンドラが未実装。
- **改善案**:
  フォーム送信・削除のテスト・Storybook 用にハンドラを追加する。
- **対応内容**:（対応後に記入）

### 32. ESLint で no-explicit-any 未明示

- **重要度**: 🔵 任意
- **箇所**: `web/eslint.config.mjs`
- **指摘内容**:
  `@typescript-eslint/no-explicit-any` が明示的に設定されていない。規約で `any` 禁止を明示している以上、`"error"` として設定すべき。
- **改善案**:
  `@typescript-eslint/no-explicit-any: "error"` を ESLint 設定に追加する。
- **対応内容**:（対応後に記入）

### 33. Sidebar/BottomNav の相対リンク

- **重要度**: 🔵 任意
- **箇所**: `web/src/components/layout/Sidebar.tsx:37`, `web/src/components/layout/BottomNav.tsx:30`
- **指摘内容**:
  `href="?action=new"` はクエリパラメータのみの相対リンクで、ページコンテキストによって挙動が変わる可能性がある。
- **改善案**:
  明示的に現在のパス + クエリパラメータの形にすることを検討する。
- **対応内容**:（対応後に記入）

---

最終更新日: 2026-04-10
