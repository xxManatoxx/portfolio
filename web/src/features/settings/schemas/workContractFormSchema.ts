import { z } from 'zod';

const overheadAllowanceUnitSchema = z.enum(['daily', 'monthly']);

export const workContractFormSchema = z.object({
  base_unit_rate: z
    .number({ invalid_type_error: '基本単価を入力してください' })
    .int('基本単価は整数で入力してください')
    .min(1, '基本単価は1円以上で入力してください'),
  fixed_overhead_allowance: z
    .number()
    .int('固定付加経費は整数で入力してください')
    .min(0, '固定付加経費は0円以上で入力してください')
    .optional(),
  overhead_allowance_unit: overheadAllowanceUnitSchema.optional(),
  closing_day: z
    .number({ invalid_type_error: '締め日を入力してください' })
    .int()
    .min(1, '締め日は1〜31の範囲で入力してください')
    .max(31, '締め日は1〜31の範囲で入力してください'),
  settlement_day: z
    .number({ invalid_type_error: '支払日を入力してください' })
    .int()
    .min(1, '支払日は1〜31の範囲で入力してください')
    .max(31, '支払日は1〜31の範囲で入力してください'),
  settlement_offset_months: z
    .number({ invalid_type_error: '支払月を選択してください' })
    .int()
    .min(0, '支払月オフセットは0〜2の範囲で入力してください')
    .max(2, '支払月オフセットは0〜2の範囲で入力してください'),
});

export type ServiceAgreementFormValues = z.infer<typeof workContractFormSchema>;
