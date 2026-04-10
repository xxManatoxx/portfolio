import { describe, expect, it } from 'vitest';

import type { ResourceEntryFormValues } from '../../schemas/resourceEntryFormSchema';
import { buildResourceEntryPayload } from '../../utils/buildResourceEntryPayload';

// Baseline: 通常時（Installment AllocationOFF）の最小有効フォーム値
const baseFormValues: ResourceEntryFormValues = {
  item_type: 'allocation',
  name: 'Consumable Resource Cost',
  category_id: 'cat-uuid',
  entry_date: '2026-04-01',
  status: 'planned',
  is_installment: false,
  value: 1000,
  effective_date: '2026-04-01',
  installments: [],
};

// Baseline: Installment AllocationON のフォーム値
const installmentFormValues: ResourceEntryFormValues = {
  item_type: 'allocation',
  name: 'ノートPC',
  category_id: 'cat-uuid',
  entry_date: '2026-04-01',
  status: 'planned',
  payment_method_id: 'pm-uuid',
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

describe('buildResourceEntryPayload — 通常時（is_installment: false）', () => {
  it('単一エントリを返す', () => {
    const result = buildResourceEntryPayload(baseFormValues);
    expect(result).toHaveLength(1);
  });

  it('value がマッピングされ、effective_date は含まれない', () => {
    const result = buildResourceEntryPayload(baseFormValues);
    expect(result[0].value).toBe(1000);
    expect(result[0]).not.toHaveProperty('effective_date');
  });

  it('共通フィールドがマッピングされる', () => {
    const result = buildResourceEntryPayload(baseFormValues);
    expect(result[0].item_type).toBe('allocation');
    expect(result[0].category_id).toBe('cat-uuid');
    expect(result[0].entry_date).toBe('2026-04-01');
    expect(result[0].status).toBe('planned');
  });

  it('オプションフィールドが指定されている場合は含まれる', () => {
    const result = buildResourceEntryPayload({
      ...baseFormValues,
      payment_method_id: 'pm-uuid',
      member_id: 'member-uuid',
      allocation_tag_id: 'label-uuid',
      memo: 'メモ',
    });
    expect(result[0].payment_method_id).toBe('pm-uuid');
    expect(result[0].member_id).toBe('member-uuid');
    expect(result[0].allocation_tag_id).toBe('label-uuid');
    expect(result[0].memo).toBe('メモ');
  });

  it('オプションフィールドが未指定の場合は含まれない', () => {
    const result = buildResourceEntryPayload(baseFormValues);
    expect(result[0]).not.toHaveProperty('payment_method_id');
    expect(result[0]).not.toHaveProperty('member_id');
    expect(result[0]).not.toHaveProperty('allocation_tag_id');
    expect(result[0]).not.toHaveProperty('memo');
  });
});

describe('buildResourceEntryPayload — Installment Allocation時（is_installment: true）', () => {
  it('installments の件数分のエントリを返す', () => {
    const result = buildResourceEntryPayload(installmentFormValues);
    expect(result).toHaveLength(3);
  });

  it('各エントリの value が installments から取られ、effective_date は含まれない', () => {
    const result = buildResourceEntryPayload(installmentFormValues);
    expect(result[0].value).toBe(40000);
    expect(result[0]).not.toHaveProperty('effective_date');
    expect(result[1].value).toBe(40000);
    expect(result[2].value).toBe(40000);
  });

  it('共通フィールドが全エントリに適用される', () => {
    const result = buildResourceEntryPayload(installmentFormValues);
    for (const item of result) {
      expect(item.item_type).toBe('allocation');
      expect(item.category_id).toBe('cat-uuid');
      expect(item.entry_date).toBe('2026-04-01');
      expect(item.status).toBe('planned');
      expect(item.payment_method_id).toBe('pm-uuid');
    }
  });

  it('均等割 exceptions に関係なく installments の値をそのまま使う', () => {
    const result = buildResourceEntryPayload({
      ...installmentFormValues,
      installments: [
        { effective_date: '2026-04-25', value: 50000, is_uniform_excluded: true },
        { effective_date: '2026-05-25', value: 35000, is_uniform_excluded: false },
        { effective_date: '2026-06-25', value: 35000, is_uniform_excluded: false },
      ],
    });
    expect(result[0].value).toBe(50000);
    expect(result[1].value).toBe(35000);
    expect(result[2].value).toBe(35000);
  });
});
