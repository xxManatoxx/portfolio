---
status: resolved
---

# 20260405_FE実装レビュー議論 ([FEATURE-ID])

本ドキュメントは、Item登録（Item Create）初期実装のフロントエンドレビューにおける議論内容を記録するものです。

---

## 対象ドキュメント

- [レビューコメント](./20260405_items_create.md)
- [ItemForm.tsx](../../../../../web/src/features/items/components/ItemForm.tsx)
- [ItemCreateModal.tsx](../../../../../web/src/features/items/components/ItemCreateModal.tsx)
- [itemFormSchema.ts](../../../../../web/src/features/items/schemas/itemFormSchema.ts)
- [itemFormSchema.test.ts](../../../../../web/src/features/items/__tests__/itemFormSchema.test.ts)
- [フロントエンド共通規約](.claude/rules/frontend/common.md)
- [UI テキスト規約](.claude/rules/design/ui-text.md)
- [テスト共通規約](.claude/rules/spec-common.md)
- [フロントエンドテスト規約](.claude/rules/frontend-testing/testing.md)
- [item 画面設計](../../../../design/screens/[FEATURE-ID]/item.md)

---

## 決定事項サマリー

### 決定済み

| 反映 | # | 議題 | 決定内容 |
|:----:|---|------|----------|
| [x] | A | Installment Allocationの考慮（BE 指摘） | 実装済み（参照: backend/20260405_items_create_議論.md:160） |
| [x] | B | モーダルにテーマが効いていない | 実装済み（テーマ適用対応完了） |
| [x] | C | ラベル・プレースホルダーの文字色が背景と同化して読めない | 実装済み（文字色修正完了） |
| [x] | 2 | useEffect の多用 | 全3本を onChange に置き換え。`handleItemTypeChange` / `handlePaymentMethodChange` / `register('item_date', { onChange })` として明示化。useEffect 自体を不要にする |
| [x] | 1 | ItemForm の責務分割設計 | B案（hooks + utils切り出し）で確定。C案（Server Component化）は Firebase ID Token が `auth.currentUser.getIdToken()`（ブラウザ専用）のため現アーキテクチャでは不可能。認証設計の見直し時に再検討 |
| [x] | 3 | 日付処理の日本時間対応と共通化 | `toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' })` を `src/lib/date.ts` の `getTodayJST(): string` として共通化。全画面で統一使用 |
| [x] | 4 | alert() → トースト/スナックバー | `sonner` 採用（shadcn/ui 公式コンポーネント・方針と整合）。`window.confirm` 代替は shadcn/ui Dialog で対応 |
| [x] | 5 | アクセシビリティ（aria 属性） | `src/components/ui/FormField.tsx` として全画面共通コンポーネントを新設（render props パターン）。`htmlFor`/`id` 明示 + `aria-invalid` + `aria-describedby` + `aria-live="polite"` をセット提供。shadcn/ui 導入時に置き換え予定 |
| [x] | 6 | value フィールドの型安全性 | B案（`Controller` コンポーネント）採用。空入力時は `undefined` として扱い `'' as unknown as number` を排除。`setValue` には `shouldDirty: true` を追加 |
| [x] | 7 | テスト設計の見直し | Zod 再テストを削除 + `if (!result.success)` → `expect.assert(result.success === false)` に全置換（約15箇所）+ `is_installment` 切り替えパターン等のビジネスロジックテストを追加。修正後に再レビューが必要 |
| [x] | 8 | ItemForm 内ビジネスロジックのテスト可能性 | A案（純粋関数化）採用。`features/items/utils/` を新設し `buildItemPayload.ts`・`calcInstallment.ts`・`calcNextExceptionMonth.ts` に切り出して単体テストを追加。修正後に再レビューが必要 |
| [x] | 9 | Installment Allocation入力 UI の再設計 | 全回数一覧方式（テーブル形式 + 均等割対象外チェック）に変更。BEスキーマ変更も MVP 内で対応。端数は最終回寄せ。折りたたみ閾値は実装時に決定 |
| [x] | 10 | フォーム入力体験の改善 | プログレッシブディスクロージャー方式（詳細オプションを折りたたみ）を MVP で対応。ステップ化は v2 以降 |


---

## 議題一覧

### 1. ItemForm の責務Installment設計

- **背景**:
  - 現状の `ItemForm.tsx`（660行）は以下を全て担っており、可読性・保守性の問題がある
    - マスタデータ取得（4本の useQuery）
    - フォーム状態管理（useForm / useFieldArray / watch 6本）
    - Installment Allocationロジック（均等割り・端数計算・例外月管理）
    - Effective Date自動計算（useEffect 経由）
    - 送信処理（items 配列の構築 + mutate 呼び出し）
  - `web/src/features/items/components/` に全コンポーネントがフラット配置されている
  - 規約（`common.md`）では'`src/features/[feature]/` にドメイン固有の components / hooks / types / services を閉じる'と定義されているが、hooks への切り出しが行われていない
  - レビュアーコメント: '引き継ぎたくない''読みにくい'と感じるほどの複雑さ

- **技術調査ポイント**:
  - React 公式が推奨するカスタム Hooks によるロジック分離パターン
  - Next.js App Router における Client Component の末端配置原則
  - `ItemCreateModal` → `ItemForm` → 各セクションコンポーネントへの階層化
  - データ取得を `useGetApiV1*` フックで行っているが、Server Component への移行可能性

- **候補案**:

  **A案: hooks への段階的切り出し（最小変更）**
  ```
  features/items/
  ├── components/
  │   ├── ItemCreateModal.tsx
  │   ├── ItemForm.tsx        ← 組み立てのみに絞る
  │   └── fields/              ← フィールドグループをコンポーネント分割
  │       ├── InstallmentFields.tsx
  │       └── BasicFields.tsx
  └── hooks/
      ├── useItemMasterData.ts    ← 4本のマスタデータ取得を集約
      ├── useInstallmentCalc.ts    ← Installment Allocation計算ロジック
      └── useEffectiveDateSync.ts  ← Effective Date自動計算 useEffect
  ```

  **B案: コンポーネント階層を再設計（中規模変更）**
  - A案に加えて、送信処理（items 配列の構築）を `useItemFormSubmit.ts` に切り出す
  - `ItemForm.tsx` は JSX の組み立てのみに特化

  **C案: Server Component からのデータ注入（大規模変更）**
  - マスタデータ（カテゴリ・Payment Method・メンバー等）を Server Component で取得して props で渡す
  - Client Component の責務をインタラクション部分のみに絞る
  - 規約'Server Component でのデータ取得を優先'に最も忠実

- **検討事項**:
  - Installment Allocationロジックは複雑なため、hooks に切り出してもテストしやすくなるか
  - A案で十分か、C案まで踏み込むべきか（コスト対効果）
  - 今後の編集画面・詳細画面との共通化を見越したコンポーネント設計

- **影響範囲（A案の場合）**:
  - `web/src/features/items/hooks/` ディレクトリ新設
  - `web/src/features/items/components/ItemForm.tsx`（hooks 呼び出しに置き換え）

---

### 2. useEffect の多用

- **背景**:
  - `ItemForm.tsx` に 3 本の useEffect が存在する:

  ```tsx
  // useEffect 1: 種別切り替え時にフィールドをクリア
  useEffect(() => {
    if (itemType === 'inflow') { setValue('payment_method_id', undefined); ... }
    setValue('category_id', '');
  }, [itemType, setValue]);

  // useEffect 2: Institutional Card以外に変更したとき → Installment Allocationを強制OFF
  useEffect(() => {
    if (!isCreditCard && isInstallment) { setValue('is_installment', false); ... }
  }, [isCreditCard, isInstallment, setValue]);

  // useEffect 3: Institutional Card選択時にEffective Date・start_month を自動計算
  useEffect(() => {
    if (!isCreditCard || !selectedPaymentMethod?.credit_card) return;
    const calculated = calculateEffectiveDate(...);
    if (calculated) { setValue('effective_date', calculated); ... }
  }, [isCreditCard, itemDate, paymentMethodId, paymentMethods, setValue]);
  ```

  - React ドキュメントは'副作用なしに計算できるものは useState/useEffect を避け、render 中に計算する'を推奨
  - useEffect でのフォーム値自動上書きは、**ユーザーの意図しない上書き**が発生しやすい

- **技術調査ポイント**:
  - React 公式: [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
  - useEffect 1（フィールドクリア）: `item_type` の変更は `onChange` イベントで処理できないか
  - useEffect 2（Installment Allocation強制OFF）: `isCreditCard` が false の場合は UI 表示自体を非表示にするため、register に影響しない設計にできないか
  - useEffect 3（Effective Date自動計算）: Institutional Card選択時のみ計算が必要。`payment_method_id` の onChange で処理できる

- **候補案**:

  **A案: onChange ハンドラへの置き換え**
  - useEffect 1・2 → `item_type`/`payment_method_id` select の `onChange` ハンドラで明示的にフィールドクリア
  - useEffect 3 → `payment_method_id` の onChange でInstitutional Card判定 + 計算実行

  **B案: useEffect を維持しつつ依存配列・条件を整理**
  - 現状維持。ただし依存配列の問題（`paymentMethods` が参照として変化し無限ループリスク）は修正する

- **検討事項**:
  - useEffect 依存配列に `paymentMethods`（配列）が含まれており、再レンダリングごとに参照が変わる可能性がある（無限ループリスクの有無を確認）
  - A案で全て onChange に置き換えられるか、一部は useEffect が適切なケースか

---

### 3. 日付処理の日本時間対応と共通化

- **背景**:
  - `const today = new Date().toISOString().split('T')[0];` は UTC 基準の日付を返す
  - 日本時間（UTC+9）では、日本時間の午前 0〜8 時 59 分の間に実行すると **前日の日付** が返る
  - 例: 日本時間 2026-04-05 00:30 → UTC では 2026-04-04 15:30 → `today = "2026-04-04"` になる
  - 同様のパターンが今後の画面でも使われる可能性が高い（シフト登録・一括登録等）

- **技術調査ポイント**:
  - 日本時間 YYYY-MM-DD を取得する正しい実装方法

  ```ts
  // 正しい実装（日本時間）
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
  // sv-SE ロケールは YYYY-MM-DD 形式を返す
  ```

  - または `Intl.DateTimeFormat` を使う方法
  - `date-fns-tz` 等のライブラリ導入の是非

- **決定すべき事項**:
  1. 日本時間取得の実装方法（`toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' })` vs ライブラリ）
  2. 共通ユーティリティの置き場（`src/lib/date.ts` 等）と関数名
  3. 適用範囲（ItemForm だけでなく、今後の画面にも統一適用するか）

- **影響範囲**:
  - `web/src/features/items/components/ItemForm.tsx`（today 計算）
  - 共通ユーティリティ新設（`web/src/lib/date.ts` 等）
  - 今後のシフト登録・一括登録画面でも同様のユーティリティを使う

---

### 4. alert() → トースト/スナックバー

- **背景**:
  - 成功時・エラー時に `alert()` を使用しており、ブロッキング UI でUXが悪い
  - 確認ダイアログも `window.confirm()` を使用している（`handleCancel` 内）
  - UI テキスト規約（`ui-text.md`）に登録完了は'登録しました'と定義されているが、現状は'Itemを登録しました'で規約と若干ずれている

  ```tsx
  onSuccess: () => {
    alert('Itemを登録しました');  // ← ブロッキング + 規約ズレ
    onSuccess();
  },
  onError: () => {
    alert('登録に失敗しました。もう一度お試しください。');  // ← ブロッキング
  },
  ```

  ```tsx
  if (isDirty && !window.confirm('入力内容が失われます。閉じますか？')) return;
  // ← confirm もブロッキング
  ```

- **技術調査ポイント**:
  - トースト UI ライブラリの選定（`react-hot-toast`、`sonner`、Radix UI Toast 等）
  - 既存の UI コンポーネントライブラリとの整合性
  - 確認ダイアログの代替（モーダル実装 or ライブラリの Dialog コンポーネント）

- **決定すべき事項**:
  1. トーストライブラリを導入するか、自前実装か
  2. 確認ダイアログ（`window.confirm` 代替）の対応方針
  3. 初期実装でトーストまで対応するか、alert で暫定運用→後続で対応か

- **影響範囲**:
  - `web/src/features/items/components/ItemForm.tsx`（alert / confirm の置き換え）
  - トースト導入の場合: `web/src/app/layout.tsx`（Toaster コンポーネントの配置）
  - 将来の全フォーム画面にも同様の対応が必要

---

### 5. アクセシビリティ（aria 属性）

- **背景**:
  - 規約（`common.md`）に'UI 部品は WAI-ARIA 準拠でアクセシビリティを担保する'と明記されている
  - 現状の ItemForm には以下の問題がある

  **5a. label と input の紐づけ**
  - 現在は `<label>` で `<input>` をラッピングする暗黙的な紐づけを採用
  - `htmlFor`/`id` の明示的紐づけがない
  - ラッピング方式は仕様上有効だが、スクリーンリーダー実装によって挙動が異なる場合がある
  - 例外: ラッピング方式が成立しない箇所（Installment Allocationトグルの `<button>` 等）では `aria-labelledby` 等が必要になる

  **5b. バリデーションエラー時の aria 属性**
  - エラー発生時に input に `aria-invalid="true"` が設定されていない
  - エラーメッセージの `<p>` に `role="alert"` または `aria-live="polite"` がない
  - スクリーンリーダーがエラーを読み上げない

  ```tsx
  // 現状
  <input type="text" {...register('name')} className="..." />
  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}

  // 期待する実装
  <input
    id="name"
    type="text"
    aria-invalid={!!errors.name}
    aria-describedby={errors.name ? 'name-error' : undefined}
    {...register('name')}
  />
  {errors.name && (
    <p id="name-error" role="alert" className="mt-1 text-xs text-red-600">
      {errors.name.message}
    </p>
  )}
  ```

- **技術調査ポイント**:
  - react-hook-form の `register` と aria 属性の組み合わせパターン
  - `role="alert"` vs `aria-live="polite"` vs `aria-live="assertive"` の使い分け（バリデーションエラーは `polite` が適切）
  - フォームコンポーネントとして再利用可能な `FormField` コンポーネントへの切り出し検討

- **決定すべき事項**:
  1. label/input の紐づけ: ラッピング方式を維持するか `htmlFor`/`id` に統一するか
  2. aria-invalid・aria-describedby の対応方針
  3. エラーメッセージの `role="alert"` 対応
  4. 共通 `FormField` コンポーネントに集約するか、各フィールドに個別に追加するか

- **影響範囲**:
  - `web/src/features/items/components/ItemForm.tsx`（全フィールド）
  - 将来の全フォーム画面に同様のパターンが必要

---

### 6. value フィールドの型安全性

- **背景**:
  - `value` / `total_value` フィールドに `register()` を使わず、手動 onChange + setValue で実装している
  - これにより react-hook-form の管理範囲外になり、値の出入りがフィールドごとに不統一

  **問題 1: `'' as unknown as number`**
  ```tsx
  setValue('value', isNaN(parsed) ? ('' as unknown as number) : parsed, {
    shouldValidate: true,
  });
  ```
  - 空入力時に `''`（文字列）を `number` 型として強制キャストしており、型安全性を完全に破壊している
  - Zod スキーマで `number` を要求しているにもかかわらず、`string` が混入する

  **問題 2: `register` 不使用による dirty 判定の不整合**
  - `register('value')` がないため、`formState.isDirty` の判定に `value` の変化が含まれない可能性がある
  - キャンセル時の'入力内容が失われます'の dirty 判定が正しく動作しない

  **問題 3: `shouldDirty` 未指定**
  ```tsx
  setValue('payment_method_id', undefined); // shouldDirty なし
  setValue('category_id', '');              // shouldDirty なし
  ```
  - useEffect による自動クリア時に `shouldDirty: true` を指定しないと、dirty フラグが更新されず UX 不整合が起きる可能性がある

  **問題 4: `setValue(..., undefined)` の妥当性**
  - Zod スキーマで `optional()` なフィールドへの `undefined` 設定は問題ないが、スキーマ定義と揃っているか確認が必要

- **技術調査ポイント**:
  - react-hook-form で `type="number"` のフィールドを型安全に扱う方法
  - `register('value', { valueAsNumber: true })` を使った場合、空入力時の挙動（`NaN` になる）
  - Zod スキーマで `z.number().nullable()` vs `z.coerce.number()` の使い分け
  - 例: `installment_count` は `{ valueAsNumber: true }` で問題なく動いているが、`value` はなぜ使っていないか

- **候補案**:

  **A案: `register` + `valueAsNumber: true` に統一**
  ```tsx
  <input
    type="number"
    {...register('value', { valueAsNumber: true })}
    ...
  />
  ```
  - 空入力時は `NaN` になるため、Zod スキーマで `z.number().positive()` に `.preprocess` を追加して対応
  - `'' as unknown as number` を完全に排除できる

  **B案: Controller コンポーネントの使用**
  ```tsx
  <Controller
    name="value"
    control={control}
    render={({ field }) => (
      <input
        type="number"
        value={field.value ?? ''}
        onChange={(e) => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
      />
    )}
  />
  ```
  - 空文字と数値を明示的に分離し、型安全性を保つ

- **決定すべき事項**:
  1. `value` / `total_value` の実装方針（A案 or B案）
  2. useEffect 内の `setValue` に `shouldDirty: true` を追加するか
  3. `setValue(..., undefined)` と Zod スキーマの整合性確認

- **影響範囲**:
  - `web/src/features/items/components/ItemForm.tsx`（value・total_value・setValue 箇所）
  - `web/src/features/items/schemas/itemFormSchema.ts`（スキーマ定義の調整）
  - `web/src/features/items/__tests__/itemFormSchema.test.ts`（テストケース追加）

---

### 7. テスト設計の見直し（itemFormSchema.test.ts）

- **背景**:
  - 現状の `itemFormSchema.test.ts`（315行）は網羅性を重視した構成で、以下の問題がある

  **問題 1: Zod の再テストになっている**
  - '`item_type` に `'other'` を渡すとエラーになる'→ これは `z.enum(['outflow', 'inflow'])` の機能テストであり、Zod ライブラリ自体の動作保証を再テストしているだけ
  - '`status` に `scheduled` / `settled` を受け付ける'→ enum に定義した値が通ることは自明であり、テストする価値がない
  - 同様に'オプションフィールドが省略可能''`value` が負の数でエラー'等は Zod の `.positive()` / `.optional()` の動作確認に過ぎない

  ```ts
  // 例: Zod の再テスト（テスト価値が低い）
  it('inflow または outflow を受け付ける', () => {
    expect(itemFormSchema.safeParse({ ...validBase, item_type: 'inflow' }).success).toBe(true);
    expect(itemFormSchema.safeParse({ ...validBase, item_type: 'outflow' }).success).toBe(true);
  });
  ```

  **問題 2: テスト内に制御構文（if / map 等）を書いている**
  - RSpec と同様、**JS/TS テストでもテスト内の条件分岐はアンチパターンとして公式に認識されている**
  - eslint-plugin-jest に専用 Lint ルールが存在する:
    - `no-conditional-expect` — if / catch 内の expect を検出
    - `no-conditional-in-test` — テスト内のあらゆる条件分岐を検出（上位互換）
  - eslint-plugin-vitest にも `no-conditional-expect` が移植済み
  - 公式の説明: *"Conditional logic in tests is usually an indication that a test is attempting to cover too much"*

  ```ts
  // 現状: if 内の expect がサイレントスキップされるリスク
  it('空文字はエラーになる', () => {
    const result = itemFormSchema.safeParse({ ...validBase, name: '' });
    expect(result.success).toBe(false);
    if (!result.success) {                              // ← success が true なら下の expect が実行されない
      expect(result.error.issues[0].message).toBe('Item Nameを入力してください');
    }
  });
  ```

  - **最大のリスク**: `if` 内の expect はリファクタリング時に条件を間違えるとサイレントに消える
  - テスト共通規約（`spec-common.md`）の AAA 原則にも違反（Act と Assert が条件分岐で混在）

  **代替: Vitest の `expect.assert` による型ナローイング**
  ```ts
  // 改善後: if 不要・型安全・フラット構造
  it('空文字はエラーになる', () => {
    const result = itemFormSchema.safeParse({ ...validBase, name: '' });

    expect.assert(result.success === false);
    // ↑ 失敗すればテスト自体が失敗する（サイレントスキップなし）
    // ↑ TypeScript が result を SafeParseError 型とナローイングする

    expect(result.error.issues[0].message).toBe('Item Nameを入力してください');
  });
  ```

  - `map` はデータ整形用途（アサーションのループではない）なので、`if` を除去すれば問題なし

  **問題 3: テストすべきビジネスロジックが不足**
  - スキーマには `superRefine` で以下のクロスフィールドバリデーションが定義されているはずだが、その組み合わせテストが薄い:
    - `is_installment: true` 時の `total_value` / `installment_count` / `start_month` 必須チェック
    - `exceptions` の合計が `total_value` 以上でエラー
    - `exceptions` の件数が `installment_count` 以上でエラー
  - これらはドメイン固有のビジネスルールであり、テストの中核であるべき

- **技術調査ポイント**:
  - テスト共通規約の'層の責務境界の遵守': スキーマテストは'Model / Domain 層'として'バリデーション、ドメインルール'を検証すべき
  - 境界値テスト: `value = 1`（最小有効値）、`installment_count = 1` / `60`（境界値）は有効。`value = 0`（境界外）も有効。ただし `value = -1` は `0` のテストと重複
  - Baseline + Delta パターン: 現状の `validBase` / `validInstallmentBase` は良い。Delta の適用が各 `it` ブロック内で行われている点は規約通り

- **方針案**:

  **削除候補（Zod 再テスト）**
  - `item_type` / `status` の enum 有効値テスト
  - 'オプションフィールドは省略可能'テスト
  - `value` が負の数 / 小数（`0` のテストで境界はカバー済み）
  - `installment_count` が小数（整数チェックは `1` と `60` の境界値で十分示唆される）

  **強化候補（ビジネスロジック）**
  - `is_installment` フラグの切り替えによるフィールド必須/不要の遷移パターン
  - `exceptions` 合計が `total_value` にちょうど等しい場合（境界値）
  - `exceptions` 件数が `installment_count - 1`（最大許容）の場合

  **制御構文の排除**
  - `if (!result.success)` → `expect.assert(result.success === false)` に置き換え（約15箇所）
  - `if (result.success)` → `expect.assert(result.success === true)` に置き換え（約2箇所）
  - 型ナローイングが効くため `result.error!` の `!` も不要になる
  - eslint-plugin-vitest の `no-conditional-expect` ルール導入も選択肢（ただし依存追加のため要判断）

- **決定すべき事項**:
  1. Zod 再テストに該当するケースをどこまで削るか
  2. AAA 原則への修正方針（条件分岐内 assert の排除）
  3. ビジネスロジックテストの追加範囲

- **影響範囲**:
  - `web/src/features/items/__tests__/itemFormSchema.test.ts`（テストケースの削除・追加・構造変更）

---

### 8. ItemForm 内ビジネスロジックのテスト可能性

- **背景**:
  - `ItemForm.tsx` 内に以下のビジネスロジックが直接埋め込まれており、コンポーネントをレンダリングしないとテストできない状態になっている
  - これらはドメイン固有の計算ロジックであり、議題 #1 の責務Installmentとも密接に関連する

  **ロジック 1: 残り均等額の派生値（89-93行目）**
  ```tsx
  const exceptionTotal = exceptions.reduce((sum, e) => sum + (e.value || 0), 0);
  const remainingCount = (installmentCount ?? 0) - exceptions.length;
  const remainingValue = totalValue ? totalValue - exceptionTotal : 0;
  const perInstallment = remainingCount > 0 ? Math.floor(remainingValue / remainingCount) : 0;
  ```
  - Installment Allocationの'残り何回でいくらか'を計算するロジック
  - 端数処理（`Math.floor`）の挙動、`remainingCount` が 0 の場合のガード等、テストすべきエッジケースがある

  **ロジック 2: onSubmit 内の items 配列構築（154-229行目）**
  ```tsx
  const onSubmit = (values: ItemFormValues) => {
    // ... Installment Allocation時: 総額から各月のValueを計算
    // ... 例外月の反映
    // ... 端数の初回寄せ（base + remainder）
    // ... effective_date の月別計算
    // ... 単件時: value + effective_date をそのまま渡す
    mutate({ data: { name, items } });
  };
  ```
  - **そもそも submit ハンドラに詰め込みすぎ** — items 配列の構築は純粋なドメインロジックであり、submit の責務ではない
  - Installment Allocation時の均等割り・端数初回寄せ・例外月の差し替え・月別 effective_date 計算が全て 1 関数内に混在
  - テストすべき組み合わせ（例外月あり/なし × 端数あり/なし × 回数パターン）が多いが、コンポーネント内にあるため単体テスト不可

  **ロジック 3: handleAddException（132-139行目）**
  ```tsx
  const handleAddException = () => {
    if (!startMonth || !installmentCount) return;
    const [year, month] = startMonth.split('-').map(Number);
    const totalMonths = month - 1 + exceptionFields.length;
    const y = year + Math.floor(totalMonths / 12);
    const m = (totalMonths % 12) + 1;
    const defaultMonth = `${y}-${String(m).padStart(2, '0')}`;
    append({ month: defaultMonth, value: 0 });
  };
  ```
  - 次の例外月の年月を自動算出する計算ロジック
  - 年跨ぎ（12月→翌年1月）の処理が正しいかテストすべきだが、コンポーネント内にあるため単体テスト不可

- **候補案**:

  **A案: 純粋関数として切り出し + 単体テスト**
  ```
  features/items/
  ├── utils/
  │   ├── buildItems.ts          ← onSubmit 内の items 配列構築ロジック
  │   ├── calcInstallment.ts       ← 均等割り・端数・派生値の計算
  │   └── calcNextExceptionMonth.ts ← 次の例外月の算出
  └── __tests__/
      ├── buildItems.test.ts
      ├── calcInstallment.test.ts
      └── calcNextExceptionMonth.test.ts
  ```
  - フォーム値（`ItemFormValues`）を入力、API リクエスト用の `items` 配列を出力とする純粋関数にする
  - コンポーネントから完全に分離され、入出力のみでテスト可能
  - 議題 #1 の責務Installment（hooks 切り出し）と組み合わせることで、`ItemForm.tsx` は JSX + hooks の組み立てのみになる

  **B案: カスタム Hook として切り出し + Hook テスト**
  - `useInstallmentCalc` hook として切り出し、`renderHook` でテストする
  - react-hook-form の `watch` / `setValue` に依存するため、純粋関数よりテストコストが高い

- **検討事項**:
  - A案が最もテストしやすいが、フォーム状態（`watch` の値）を引数で渡す必要があり、呼び出し側のボイラープレートが増える
  - B案はフォーム状態へのアクセスが自然だが、`renderHook` + `useForm` のセットアップが必要
  - 議題 #1 の方針が決まればこちらの実装方針も自然に決まるため、#1 と合わせて議論すべき

- **決定すべき事項**:
  1. `onSubmit` 内の items 構築ロジックを純粋関数（A案）にするか Hook（B案）にするか
  2. 派生値計算（`perInstallment` 等）を切り出すか、render 内の計算のまま残すか
  3. `handleAddException` の月算出ロジックを切り出すか
  4. テストの配置場所（`__tests__/` vs `utils/__tests__/`）

- **影響範囲**:
  - `web/src/features/items/components/ItemForm.tsx`（ロジック部分の切り出し）
  - `web/src/features/items/utils/`（新設）
  - `web/src/features/items/__tests__/`（テスト追加）
  - 議題 #1 の責務Installment方針に依存

---

### 9. Installment Allocation入力 UI の再設計

- **背景**:
  - 現行のInstallment Allocation UI は'例外月を追加'ボタンで都度入力欄を追加する方式
  - この方式には以下の問題がある:
    - 何を入力すれば良いか直感的にわからない（'Valueが異なる月を追加'だけでは文脈が不足）
    - 支払い全体像が見えない — どの月にいくら支払うかを一覧で把握できない
    - '例外月'の概念自体が一般ユーザーには馴染みにくい

  ```tsx
  // 現行: 例外月を1件ずつ追加する方式
  <button onClick={handleAddException}>Valueを追加</button>
  // → 追加された月のValueだけ見える。他の月がいくらかは'残り N 回: 約 X 円/回'でしか把握できない
  ```

- **レビュアー提案: 全回数分の入力欄を一覧表示する方式**:

  **フロー**:
  1. 分割回数を入力
  2. 支払い開始時期を入力
  3. 回数分の入力欄をテーブル形式で一括生成（初期値は均等割りValue）
  4. '均等割対象外'チェックボックスで個別月のValueを手入力に切り替え
  5. 均等割対象外の合計を差し引いた残額を、対象月に自動で均等配分

  **UI イメージ**:
  ```text
  | 支払年月日   | Value       | 均等割対象外 |
  | 2026-05-01  | [  40,000] | [ ]         |
  | 2026-06-01  | [  40,000] | [ ]         |
  | 2026-07-01  | [  40,000] | [ ]         |
  ```

  - チェックを入れた行はValueを手入力可能に。チェックなしの行は自動計算で埋まる
  - テーブル表示により各月の支払額が一覧で把握でき、全体像が見える
  - 入力完了後はテーブルを折りたためると画面がスッキリする

  **計算ルール**:
  - `残り均等割対象額 = 支払総額 - 均等割対象外のValue合計`
  - `各月のValue = 残り均等割対象額 ÷ 均等割対象の月数`
  - 均等割対象外の合計が支払総額を超えた場合はエラー
  - 端数は最終支払月に寄せる（または初回に寄せる — 要決定）

- **現行方式との比較**:

  | 観点 | 現行（例外月追加方式） | 提案（全回数一覧方式） |
  |------|----------------------|----------------------|
  | 全体像の把握 | 残り N 回の概算のみ | 全月のValueが一覧で見える |
  | 操作の直感性 | '例外月'概念の理解が必要 | チェックを入れてValueを変えるだけ |
  | 入力ステップ | 例外がある月だけ追加 | 全月が表示される（多い場合は長い） |
  | 実装の複雑さ | `useFieldArray` で動的追加 | 固定長配列 + チェック切り替え |
  | 回数が多い場合 | 例外のみ表示で軽い | 60回分のテーブルは長い → 折りたたみ必須 |

- **検討事項**:
  - 回数が多い場合（最大60回）のテーブル表示は画面が長くなる。折りたたみ or ページネーション or '均等割対象外の月だけ展開'等の UX 対策が必要
  - 現行の `exceptions` 配列のスキーマ設計と互換性があるか、スキーマの再設計が必要か
  - 議題 #8 の items 配列構築ロジックの再設計とセットで検討すべき
  - 画面設計ドキュメント（`item.md`）への反映が必要 → 議題 #1 の責務Installmentにも影響

- **決定すべき事項**:
  1. 現行方式（例外月追加）を維持するか、全回数一覧方式に変更するか
  2. 変更する場合、端数の寄せ先（初回 or 最終回）
  3. 60回等の長いテーブルへの UX 対策
  4. 画面設計ドキュメントの更新スコープ（この変更は画面設計変更に該当）

- **影響範囲**:
  - `docs/design/screens/[FEATURE-ID]/item.md`（画面設計の更新）
  - `web/src/features/items/schemas/itemFormSchema.ts`（スキーマの再設計）
  - `web/src/features/items/components/ItemForm.tsx`（Installment Allocation UI の再実装）
  - 議題 #1（責務Installment）・#8（ロジック切り出し）と連動

---

### 10. フォーム入力体験の改善（ステップ化・デフォルト値）

- **背景**:
  - 現行のItem登録モーダルは全入力欄（種別・Item Name・カテゴリ・Payment Method・Value・日付・Label・ステータス・メンバー・メモ + Installment Allocation時の追加フィールド）を 1 画面に一括表示している
  - ターゲットユーザー（主婦・大学生・会計用語に馴染みのない一般ユーザー）にとって、全フィールドが一度に並ぶと'何から入力すべきか'が分かりづらい
  - Installment Allocation ON 時はフィールド数がさらに増え、スクロール量も多くなる
  - これはItem登録に限った問題ではなく、シフト登録・Payment Method登録等の入力画面全般に共通する課題

- **レビュアー提案 1: モーダル内ステップ（ウィザード）方式**:

  **イメージ**:
  ```
  ステップ 1: 基本情報（種別・Item Name・カテゴリ）
    → [次へ]
  ステップ 2: Value・日付（Value・Transaction Date・Effective Date / Installment Allocation設定）
    → [次へ]
  ステップ 3: オプション（Label・メンバー・メモ）
    → [登録する]
  ```

  - 1 ステップあたりの入力Activity Itemを 2〜4 個に絞り、認知負荷を下げる
  - 進捗バー or ステップインジケーターで'今どこにいるか'を明示
  - '戻る'で前のステップに戻れる
  - ステップの自動スキップはしない。デフォルト値が入っていれば確認して'次へ'を押すだけで進める設計

- **レビュアー提案 2: デフォルト値による入力負荷の軽減**:

  **候補**:
  | フィールド | デフォルト値の案 | 設定方法 |
  |-----------|----------------|---------|
  | 種別 | Outflow（利用頻度が高い） | 固定 |
  | ステータス | 予定 | 固定（現行で対応済み） |
  | カテゴリ | 前回使用したカテゴリ or ユーザー設定 | localStorage or マスタ設定 |
  | Payment Method | メインのPayment Method（ユーザー設定） | マスタ設定（`is_default` フラグ等） |
  | Transaction Date | 今日 | 固定（現行で対応済み） |
  | メンバー | ログインユーザー自身 | 自動設定 |

  - マスタ管理でデフォルト値を設定できるようにすると、毎回の入力が'Item Name・Value'の 2 Activity Item程度で済む場合がある
  - Payment Methodマスタに `is_default: true` を追加し、新規登録時に自動選択する案

- **検討事項**:
  - ステップ方式のコスト対効果 — 初期実装で導入するか、入力が複雑化した段階で検討するか
  - ステップ間のバリデーションタイミング（各ステップで即バリデーション or 最終ステップで一括）
  - react-hook-form のステップフォーム実装パターン（`useFormContext` でステップ間共有 or 各ステップ独立）
  - デフォルト値の保存先（localStorage / DB のユーザー設定 / Payment Methodマスタの `is_default`）
  - モバイルファーストの観点 — スマホではステップ方式がより有効（画面が小さいため一括表示の負荷が高い）
  - プロダクトコンセプト'Project Dashboardを開く感覚で誰でも使える'との整合性

- **決定すべき事項**:
  1. ステップ方式を採用するか、現行の一括表示を維持するか
  2. 採用する場合、初期実装スコープか後続対応か
  3. ステップのグルーピング方針（何を 1 ステップにまとめるか）
  4. デフォルト値の保存方法と対象フィールド
  5. Item登録以外の画面（シフト登録・Payment Method登録等）への展開方針

- **影響範囲**:
  - `docs/design/screens/[FEATURE-ID]/item.md`（画面設計の更新）
  - `web/src/features/items/components/ItemForm.tsx`（ステップ化する場合は大幅な構造変更）
  - `web/src/features/items/components/ItemCreateModal.tsx`（ステップインジケーター等の追加）
  - デフォルト値の場合: Payment Methodマスタの DB 設計（`is_default` カラム追加）、API 変更
  - 全画面共通の方針として、今後の登録画面にも同じパターンを適用

---

## 議論ハイライト

### #1 ItemForm 責務Installment（2026-04-06）

- 現状の `ItemForm.tsx`（660行）はマスタデータ取得・フォーム状態管理・Installment Allocationロジック・Effective Date計算・送信処理を全て担っており、テスト不能・引き継ぎ困難な状態
- **C案（Server Component化）は不可と確定**。Firebase ID Token の取得が `auth.currentUser.getIdToken()`（Firebase SDK / ブラウザ専用 API）に依存しており、Server Component（Node.js ランタイム）では呼び出せない。認証アーキテクチャを Firebase セッションクッキー方式等に変更しない限り実現不可
- **決定: B案（hooks + utils切り出し）**で確定。hooks 切り出し + 純粋関数化（#8 と連動）で ItemForm を JSX + hooks 組み立てのみに縮小
- 初期実装がお手本になる前提で、以下のファイル構成で設計する:

  ```
  features/items/
  ├── components/
  │   ├── ItemCreateModal.tsx          ← モーダル殻のみ
  │   ├── ItemForm.tsx                 ← JSX 組み立てのみ
  │   └── item-form/
  │       └── InstallmentSection.tsx    ← Installment Allocationセクション（394〜550行を移管）
  ├── hooks/
  │   ├── useItemFormState.ts          ← watch 6本 + isCreditCard 派生値
  │   ├── useItemFormSync.ts           ← フィールド連動制御（useEffect / onChange）
  │   ├── useInstallmentCalc.ts         ← 均等割り派生値計算
  │   └── useItemFormSubmit.ts         ← mutate 呼び出し + buildItemPayload 呼び出し
  └── utils/
      └── buildItemPayload.ts          ← items 配列構築の純粋関数（185〜228行を移管）
  ```

---

### #2 useEffect の多用（2026-04-06）

- **決定: 全3本の useEffect を onChange に置き換える**
- useEffect 3 については当初'`item_date` の変化も拾う必要があり維持が妥当'とされていたが、react-hook-form の `register` が `onChange` オプションを受け付けるため、無理のない実装で置き換え可能と判明
  ```tsx
  {...register('item_date', { onChange: (e) => { if (isCreditCard) recalculateEffectiveDate(e.target.value) } })}
  ```
- 各 onChange ハンドラの責務:
  - `handleItemTypeChange` — item_type 変更時に `payment_method_id`・`outflow_label_id`・`category_id` をクリア
  - `handlePaymentMethodChange` — Payment Method変更時に'Institutional Card以外ならInstallment Allocationリセット''Institutional CardならEffective Dateを再計算'を担う
  - `register('item_date', { onChange: ... })` — Transaction Date変更時にInstitutional Card選択中ならEffective Dateを再計算
- ~~useEffect 3 の依存配列に `paymentMethods`（無限ループリスク）~~ → useEffect 自体が不要になるため解消

---

### #3 日付処理の日本時間対応（2026-04-06）

- `new Date().toISOString().split('T')[0]` は UTC 基準のため、日本時間 0〜8時台に前日日付が返るバグがある
- **決定**: `toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' })` を `src/lib/date.ts` の `getTodayJST(): string` として共通化。シフト登録・一括登録等の全画面で統一使用

---

### #4 alert() → トースト（2026-04-06）

- sonner / react-hot-toast / 自前実装を比較
- **決定: sonner を採用**。shadcn/ui の公式コンポーネントであり、プロジェクトの shadcn/ui 採用方針（FE設計書・FE-AI環境初期壁打ちで決定済み）と整合する
  - App Router の `layout.tsx` に直置き可（`'use client'` ラッパー不要）
  - 週次 DL 3,180万（react-hot-toast の約9倍）、ARIA 対応済み
- `window.confirm` 代替は shadcn/ui の `Dialog` コンポーネントで対応

---

### #5 アクセシビリティ（2026-04-06）

- shadcn/ui は採用方針決定済みだが未インストール。現時点では `Button.tsx` のみ存在
- **決定**: `src/components/ui/FormField.tsx` として全画面共通コンポーネントを新設
  - render props パターンで `<input>` / `<select>` / `<textarea>` に対応
  - `useId()` で SSR 安全な ID 生成
  - `htmlFor`/`id` 明示 + `aria-invalid` + `aria-describedby` + `aria-live="polite"` をセット提供
- shadcn/ui 導入時にこの独自 FormField を shadcn/ui の `Form` / `FormField` / `FormMessage` に置き換える

---

### #6 value フィールドの型安全性（2026-04-06）

- 現状の `'' as unknown as number` は型安全性を完全に破壊している
- **決定**: B案（`Controller` コンポーネント）採用。空入力時に `undefined` として扱うことで Zod の `optional()` と整合。`shouldDirty: true` も同時追加

---

### #7 テスト設計の見直し（2026-04-06）

- **決定**: 以下を一括対応（修正後に再レビューが必要）
  1. Zod 再テスト削除（enum 有効値・optional 確認等）
  2. `if (!result.success)` → `expect.assert(result.success === false)` に全置換（約15箇所）
  3. `is_installment` フラグ切り替えパターン・`exceptions` 合計境界値等のビジネスロジックテストを追加

---

### #8 ItemForm 内ビジネスロジックのテスト可能性（2026-04-06）

- onSubmit 内の items 配列構築（185〜228行）・均等割り派生値計算（89〜93行）・handleAddException の月算出（132〜139行）がコンポーネント内に閉じ込められており単体テスト不能
- **決定**: A案（純粋関数化）採用（修正後に再レビューが必要）
  - `features/items/utils/buildItemPayload.ts` — items 配列構築
  - `features/items/utils/calcInstallment.ts` — 均等割り・端数・派生値計算
  - `features/items/utils/calcNextExceptionMonth.ts` — 次の例外月算出

---

### #9 Installment Allocation入力 UI 再設計（2026-04-06）

- 現行の'例外月を追加'方式はターゲットユーザーに'例外'の概念が伝わらない
- **決定**: 全回数一覧方式（テーブル形式 + 均等割対象外チェック）に変更。BEスキーマ変更も MVP 内で対応
  - 素人目・UX両視点で支持
  - 計算ルール: 均等割対象外の合計を支払総額から差し引き、残額を対象月で均等配分。端数は最終回に寄せ
  - 60回超のテーブルは折りたたみで対応（閾値は実装時に決定）
- BE側は現行の `exceptions` 方式から各月のValueを明示する方式に変更。BEレビューログ（`20260406_items_create_議論.md`）と整合確認が必要

---

### #10 フォーム入力体験の改善（2026-04-06）

- ウィザード型ステップ化はItem登録のユースケース（Project Dashboardへの書き込み）に対して過剰な解法。'戻る'操作コストが問題になる可能性がある
- **決定**: ウィザード型ではなく'プログレッシブディスクロージャー（詳細オプションを折りたたみ表示）'を MVP で対応。実際の挙動は実装後に触って確認する
  - 常時表示: 種別・Item Name・カテゴリ・Value・Transaction Date
  - 詳細（折りたたみ）: Payment Method・Installment Allocation設定・Label・メンバー・メモ
  - 'Item NameとValueだけ入力してすぐ登録'ニーズに対応
  - 実装コストが低く、議題#1の責務Installmentと独立して対応可能
- ステップ化（ウィザード型）は v2 以降で実際のユーザー行動データを見てから判断

---

最終更新日: 2026-04-06
