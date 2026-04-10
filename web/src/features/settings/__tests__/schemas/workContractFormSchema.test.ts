import { describe, expect, it } from 'vitest';

import { workContractFormSchema } from '../../schemas/workContractFormSchema';

const validBase = {
  base_unit_rate: 1028,
  fixed_overhead_allowance: 500,
  overhead_allowance_unit: 'daily' as const,
  closing_day: 15,
  settlement_day: 25,
  settlement_offset_months: 1,
};

describe('workContractFormSchema', () => {
  it('有効なデータで通過する', () => {
    expect(workContractFormSchema.safeParse(validBase).success).toBe(true);
  });

  it('基本単価が0の場合はエラーになる', () => {
    const result = workContractFormSchema.safeParse({ ...validBase, base_unit_rate: 0 });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('base_unit_rate');
  });

  it('固定付加経費が負の値の場合はエラーになる', () => {
    const result = workContractFormSchema.safeParse({ ...validBase, fixed_overhead_allowance: -1 });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('fixed_overhead_allowance');
  });

  it('Settlement Dateが0の場合はエラーになる', () => {
    const result = workContractFormSchema.safeParse({ ...validBase, closing_day: 0 });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('closing_day');
  });

  it('Settlement Dateが32の場合はエラーになる', () => {
    const result = workContractFormSchema.safeParse({ ...validBase, closing_day: 32 });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('closing_day');
  });

  it('支払月オフセットが3の場合はエラーになる', () => {
    const result = workContractFormSchema.safeParse({ ...validBase, settlement_offset_months: 3 });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('settlement_offset_months');
  });

  it('fixed_overhead_allowance を省略しても通過する', () => {
    const { fixed_overhead_allowance: _, ...data } = validBase;
    expect(workContractFormSchema.safeParse(data).success).toBe(true);
  });
});
