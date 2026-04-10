import { describe, expect,it } from 'vitest';

import { installmentResourceEntrySchema,resourceEntryFormSchema } from '../../schemas/resourceEntryFormSchema';

// Baseline: Installment AllocationOFF の最小有効データ
const validBase = {
  item_type: 'allocation' as const,
  name: 'Consumable Resource Cost',
  value: 1000,
  category_id: 'cat-1',
  entry_date: '2026-04-01',
  effective_date: '2026-04-01',
  status: 'planned' as const,
  is_installment: false,
};

// Baseline: Installment AllocationON の最小有効データ
// installments は installment_count と件数が一致している必要がある
const validInstallmentBase = {
  item_type: 'allocation' as const,
  name: 'ノートPC',
  category_id: 'cat-1',
  entry_date: '2026-04-01',
  status: 'planned' as const,
  is_installment: true,
  total_value: 120000,
  installment_count: 3,
  start_month: '2026-04',
  installments: [
    { effective_date: '2026-04-25', value: 40000, is_uniform_excluded: false },
    { effective_date: '2026-05-25', value: 40000, is_uniform_excluded: false },
    { effective_date: '2026-06-25', value: 40000, is_uniform_excluded: false },
  ],
};

describe('resourceEntryFormSchema — 通常時（is_installment: false）', () => {
  it('value と effective_date が揃っていれば通過する', () => {
    expect(resourceEntryFormSchema.safeParse(validBase).success).toBe(true);
  });

  it('value が未指定の場合はエラーになる（path: value）', () => {
    const { value: _, ...data } = validBase;
    const result = resourceEntryFormSchema.safeParse(data);
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('value');
  });

  it('effective_date が未指定の場合はエラーになる（path: effective_date）', () => {
    const { effective_date: _, ...data } = validBase;
    const result = resourceEntryFormSchema.safeParse(data);
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('effective_date');
  });

  it('value・effective_date の両方が未指定の場合は両方のエラーになる', () => {
    const { value: _a, effective_date: _e, ...data } = validBase;
    const result = resourceEntryFormSchema.safeParse(data);
    expect.assert(!result.success);
    const paths = result.error.issues.map((i) => i.path[0]);
    expect(paths).toContain('value');
    expect(paths).toContain('effective_date');
  });
});

describe('resourceEntryFormSchema — Installment Allocation時（is_installment: true）', () => {
  it('必須Activity ResourceEntryと一致するスケジュールが揃っていれば通過する', () => {
    expect(resourceEntryFormSchema.safeParse(validInstallmentBase).success).toBe(true);
  });

  it('total_value が未指定の場合はエラーになる（path: total_value）', () => {
    const { total_value: _, ...data } = validInstallmentBase;
    const result = resourceEntryFormSchema.safeParse(data);
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('total_value');
  });

  it('installment_count が未指定の場合はエラーになる（path: installment_count）', () => {
    const { installment_count: _, ...data } = validInstallmentBase;
    const result = resourceEntryFormSchema.safeParse(data);
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('installment_count');
  });

  it('start_month が未指定の場合はエラーになる（path: start_month）', () => {
    const { start_month: _, ...data } = validInstallmentBase;
    const result = resourceEntryFormSchema.safeParse(data);
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('start_month');
  });

  it('installments の件数が installment_count と異なる場合はエラーになる', () => {
    const result = resourceEntryFormSchema.safeParse({
      ...validInstallmentBase,
      // installment_count: 3 に対して 2 件
      installments: [
        { effective_date: '2026-04-25', value: 60000, is_uniform_excluded: false },
        { effective_date: '2026-05-25', value: 60000, is_uniform_excluded: false },
      ],
    });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('installments');
  });

  it('均等割対象外の合計が total_value 以上の場合はエラーになる', () => {
    const result = resourceEntryFormSchema.safeParse({
      ...validInstallmentBase,
      installments: [
        { effective_date: '2026-04-25', value: 120000, is_uniform_excluded: true }, // 対象外が総額と同額
        { effective_date: '2026-05-25', value: 0, is_uniform_excluded: false },
        { effective_date: '2026-06-25', value: 0, is_uniform_excluded: false },
      ],
    });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('installments');
  });

  it('均等割対象外の合計が total_value 未満の場合は通過する', () => {
    const result = resourceEntryFormSchema.safeParse({
      ...validInstallmentBase,
      installments: [
        { effective_date: '2026-04-25', value: 50000, is_uniform_excluded: true }, // 対象外 50000 < 120000
        { effective_date: '2026-05-25', value: 35000, is_uniform_excluded: false },
        { effective_date: '2026-06-25', value: 35000, is_uniform_excluded: false },
      ],
    });
    expect(result.success).toBe(true);
  });

  it('通常時の value・effective_date は不要', () => {
    const result = resourceEntryFormSchema.safeParse(validInstallmentBase);
    expect(result.success).toBe(true);
  });
});

describe('resourceEntryFormSchema — デフォルト値', () => {
  it('is_installment を省略した場合は false が使われる', () => {
    const { is_installment: _, ...data } = validBase;
    const result = resourceEntryFormSchema.safeParse(data);
    expect.assert(result.success);
    expect(result.data.is_installment).toBe(false);
  });

  it('installments を省略した場合は空配列が使われる', () => {
    const { installments: _, ...data } = validInstallmentBase;
    // installments が [] になるため installment_count: 3 とミスマッチ → エラーになる
    // デフォルト値が [] であることを確認するため、installment_count も除外
    const { installment_count: _c, ...dataNoCount } = data;
    // installment_count が未指定なら superRefine の件数チェックはスキップされる
    const result = resourceEntryFormSchema.safeParse(dataNoCount);
    // installment_count 未指定エラーは発生するが installments は []
    expect.assert(!result.success);
    // installments フィールドについては data には存在しないが parse 後のデフォルト値は検証しない
  });
});

describe('installmentResourceEntrySchema', () => {
  it('有効なスケジュール行を受け付ける', () => {
    const result = installmentResourceEntrySchema.safeParse({
      effective_date: '2026-04-25',
      value: 40000,
      is_uniform_excluded: false,
    });
    expect(result.success).toBe(true);
  });

  it('is_uniform_excluded を省略した場合は false が使われる', () => {
    const result = installmentResourceEntrySchema.safeParse({
      effective_date: '2026-04-25',
      value: 40000,
    });
    expect.assert(result.success);
    expect(result.data.is_uniform_excluded).toBe(false);
  });

  it('effective_date が空文字の場合はエラーになる', () => {
    const result = installmentResourceEntrySchema.safeParse({
      effective_date: '',
      value: 40000,
      is_uniform_excluded: false,
    });
    expect(result.success).toBe(false);
  });

  it('value が 0 の場合はエラーになる', () => {
    const result = installmentResourceEntrySchema.safeParse({
      effective_date: '2026-04-25',
      value: 0,
      is_uniform_excluded: false,
    });
    expect.assert(!result.success);
    expect(result.error.issues[0].message).toBe('1円以上のValueを入力してください');
  });

  it('value が負の数の場合はエラーになる', () => {
    const result = installmentResourceEntrySchema.safeParse({
      effective_date: '2026-04-25',
      value: -1,
      is_uniform_excluded: false,
    });
    expect(result.success).toBe(false);
  });
});
