# effective_date 責務移行設計

effective_date の計算責務を FE → BE に移す。API リクエストから effective_date を除外する。

updated_at: 2026-04-09

## 関連ドキュメント

- アーキテクチャ移行設計: [backend-architecture-migrate-design.md](../../../backend-architecture-migrate-design.md)
- 壁打ち議事録: [20260408_壁打ち_アーキテクチャ設計方針.md](../../discussions/20260408_壁打ち_アーキテクチャ設計方針.md)（議題 #4, #15）

---

## 方針

- effective_date の計算責務を FE → BE に移す
- FE は表示用にプレビュー計算するが、送信値には含めない
- BE は Item 保存時に Model が payment_method から自動計算する
- **FE の計算ロジックは削除しない** — プレビュー表示用に残す。送信から除外するだけ

---

## API Contract の変更

| スキーマ | フィールド | 変更 |
|---------|----------|------|
| `CreateItemItemSchema` | `effective_date` | **削除**（BE が自動計算） |
| `BulkCreateItemsRequestSchema` | `settlement_day` | **削除**（BE が payment_method から導出） |
| `BulkCreateItemsRequestSchema` | `payment_method_id` | **必須に変更**（optional → required） |
| `ItemSummarySchema` | `effective_date` | 変更なし（レスポンスには引き続き含む） |
| `ItemInGroupSchema` | `effective_date` | 変更なし（同上） |
| `BulkCreateItemsResponseSchema` | `effective_date` | 変更なし（同上） |

---

## BE の変更

### Model の変更

| Model | 変更 |
|-------|------|
| `Item` | `before_validation :set_effective_date` を追加。payment_method から計算 |
| `PaymentMethod` | `calculate_effective_date(item_date)` メソッドを追加 |
| `CreditCard` | Settlement Date・Due Date・オフセット月から effective_date を導出するロジック |

```ruby
# Item モデル
before_validation :set_effective_date

def set_effective_date
  if payment_method.present?
    self.effective_date = payment_method.calculate_effective_date(item_date)
  else
    self.effective_date = item_date
  end
end
```

> **注意:** 壁打ち議事録のコード例では `if: :payment_method_changed?` の条件があるが、
> 新規作成時に payment_method が nil のケースで発火しない可能性がある。
> 条件なしで常に実行し、メソッド内で payment_method の有無を判定する方が安全。

### Form の変更

| Form | フィールド | 変更 |
|------|----------|------|
| `ItemForm` | `effective_date` | 許可属性から**削除** |
| `ItemForm` | `payment_method_id` | 一括登録時は**必須に変更** |

### 既存データとの整合性

- 既存の Item レコードは FE が計算した effective_date を持っている
- Phase 4a（後方互換期間）中は既存データの effective_date は変更しない
- バックフィルの要否は別途判断する（FE と BE の計算結果が一致するか検証してから決定）

---

## FE の変更

| ファイル | 変更 |
|---------|------|
| `buildItemPayload.ts` | `effective_date` を送信ペイロードから**除外** |
| `itemFormSchema.ts` | `effective_date` は表示用に**残す**（バリデーション対象からは外す） |
| `useEffectiveDateCalculation.ts` | **変更なし**（プレビュー表示用にそのまま利用） |
| `useItemFormSync.ts` | **変更なし**（フォーム内の表示更新は継続） |
| `calcInstallment.ts` | **変更なし**（Installment Allocationプレビュー用にそのまま利用） |
| `InstallmentSection.tsx` | **変更なし**（disabled フィールドでの表示は継続） |

### FE テストの変更

| テストファイル | 変更 |
|-------------|------|
| `buildItemPayload.test.ts` | ペイロードに `effective_date` が含まれないことを検証に追加 |
| `useEffectiveDateCalculation.test.ts` | **変更なし**（計算ロジック自体は維持） |
| `calcInstallment.test.ts` | **変更なし** |

---

## 移行フェーズ

> **この移行は API の破壊的変更を含む。**
> 同時デプロイのリスクを回避するため、後方互換ステップに分割する。

### Phase 4a: BE が両方受け付ける（後方互換期間）

**目的:** 旧 FE（effective_date を送信する）と新 FE（送信しない）の両方に対応する BE を先行デプロイする。

**作業:**

1. **BE Model の変更**
   - `PaymentMethod#calculate_effective_date(item_date)` メソッドを追加
     - Institutional Card: closing_day / settlement_day / settlement_offset_months から計算
     - 非Institutional Card: item_date をそのまま返す
   - `Item` に `before_validation :set_effective_date` を追加
     - payment_method が存在する場合: `payment_method.calculate_effective_date(item_date)`
     - payment_method が nil の場合（Inflow等）: `item_date` をそのまま使用
   - **FE から送信された effective_date は `before_validation` で上書きされるため無視される**

2. **BE Form の変更（後方互換）**
   - `ItemForm` の `effective_date` は許可属性に**残す**（旧 FE が送っても 400 にならない）
   - `payment_method_id` は optional の**まま**（旧 FE が省略しても動く）

**Spec:**

- `spec/models/item_spec.rb`
  - `set_effective_date`: Institutional Cardの場合に正しく計算されること
  - `set_effective_date`: 非Institutional Cardの場合に item_date がそのまま設定されること
  - `set_effective_date`: payment_method が nil の場合に item_date が使用されること
  - `set_effective_date`: FE から effective_date を送っても上書きされること
- `spec/models/payment_method_spec.rb`
  - `calculate_effective_date`: Settlement Date前の購入 → 当月請求のDue Date
  - `calculate_effective_date`: Settlement Date後の購入 → 翌月請求のDue Date
  - `calculate_effective_date`: 年またぎのケース
  - `calculate_effective_date`: settlement_offset_months が 0 / 1 / 2 のケース
- 既存の `spec/requests/api/v1/item_groups_spec.rb` は変更なし（effective_date を送っても BE で上書きされるだけ）

**完了条件:** 全 Spec Green。旧 FE との互換性が維持されていること

**ロールバック:** Cloud Run の BE リビジョン切り戻しで即座にロールバック可能（FE は変更なし）

---

### Phase 4b: FE の更新

**目的:** FE から effective_date の送信を停止する。

**作業:**

1. **FE の変更**
   - `buildItemPayload.ts`: 送信ペイロードから `effective_date` を除外
   - `itemFormSchema.ts`: `effective_date` のバリデーションを送信必須から外す（表示用に残す）
   - 計算ロジック（`useEffectiveDateCalculation` / `calcInstallment` / `useItemFormSync`）は変更なし

2. **FE テストの変更**
   - `buildItemPayload.test.ts`: ペイロードに `effective_date` が含まれないことを検証に追加

**完了条件:** FE テスト Green。ペイロードに `effective_date` が含まれないこと

**ロールバック:** Vercel / Cloud Run の FE リビジョン切り戻し。BE は Phase 4a で後方互換なので FE だけ切り戻しても問題なし

---

### Phase 4c: BE から旧パスを削除

**目的:** 後方互換期間を終了し、BE の Form を最終形にする。

**作業:**

1. **API Contract の変更**
   - `CreateItemItemSchema` から `effective_date` を削除
   - `BulkCreateItemsRequestSchema` から `settlement_day` を削除
   - `BulkCreateItemsRequestSchema` の `payment_method_id` を optional → required に変更
   - `make api-gen` を実行して生成ファイルを更新

2. **BE Form の変更（最終形）**
   - `ItemForm` から `effective_date` を許可属性から削除
   - `payment_method_id` を一括登録時に必須に変更

**Spec:**

- `spec/forms/v1/item_form_spec.rb`（既存を更新）
  - `effective_date` パラメータを送っても無視されること
- `spec/requests/api/v1/item_groups_spec.rb`（既存を更新）
  - リクエストから `effective_date` を削除
  - レスポンスに `effective_date` が BE 計算値で含まれていること

**完了条件:** 全 Spec Green（BE + FE）。`make api-gen` が成功すること

**ロールバック:** BE リビジョン切り戻し。ただし FE は Phase 4b で送信停止済みなので、Form が effective_date を受け付けなくても影響なし

---

## 移行の原則

1. **Phase 4a → 4b → 4c の順序を守る** — 同時デプロイを回避し、各ステップで個別にロールバック可能にする
2. **FE の計算ロジックは削除しない** — プレビュー表示用に残す。送信から除外するだけ
3. **既存データのバックフィルは慎重に** — FE と BE の計算結果の一致を検証してから判断する
4. **`make api-gen` で型を再生成** — Phase 4c で API Contract を変更した後に必ず実行する

---

## FE と BE の計算一致検証（Phase 4a の追加タスク）

Phase 4a で BE の計算ロジックを追加した後、既存データと BE 計算結果を比較する検証を行う:

```ruby
# Rails console で実行
Item.where.not(payment_method_id: nil).find_each do |item|
  be_calculated = item.payment_method.calculate_effective_date(item.item_date)
  if item.effective_date != be_calculated
    puts "Item##{item.id}: FE=#{item.effective_date}, BE=#{be_calculated}"
  end
end
```

不一致がゼロであれば、バックフィルは不要。不一致がある場合は原因を調査し、バックフィルの要否を判断する。
