import { z } from 'zod';

export const installmentResourceEntrySchema = z.object({
  effective_date: z.string().min(1), // yyyy-MM-dd（自動計算）
  value: z
    .number({ invalid_type_error: 'Valueを入力してください' })
    .int()
    .min(1, '1円以上のValueを入力してください'),
  is_uniform_excluded: z.boolean().default(false), // 均等割対象外チェック
});

export const resourceEntryFormSchema = z
  .object({
    // 共通
    item_type: z.enum(['supply', 'allocation']),
    name: z.string().min(1, 'ResourceEntry Nameを入力してください').max(100, '100文字以内で入力してください'),
    category_id: z.string().min(1, 'カテゴリを選択してください'),
    entry_date: z.string().min(1, 'Transaction Dateを入力してください'),
    payment_method_id: z.string().optional(),
    status: z.enum(['planned', 'committed']),
    allocation_tag_id: z.string().optional(),
    member_id: z.string().optional(),
    memo: z.string().max(500, '500文字以内で入力してください').optional(),

    // 通常時（Installment AllocationOFF）
    value: z
      .number({ invalid_type_error: 'Valueを入力してください' })
      .int()
      .min(1, '1円以上のValueを入力してください')
      .optional(),
    effective_date: z.string().optional(),

    // Installment Allocation（Institutional Card選択時のみ）
    is_installment: z.boolean().default(false),
    total_value: z
      .number({ invalid_type_error: '支払総額を入力してください' })
      .int()
      .min(1, '1円以上のValueを入力してください')
      .optional(),
    installment_count: z.number().int().min(1).max(60).optional(),
    start_month: z.string().optional(), // yyyy-MM
    // 全回数分の支払いスケジュール。Installment AllocationON時に自動生成・管理
    installments: z.array(installmentResourceEntrySchema).default([]),
  })
  .superRefine((data, ctx) => {
    if (!data.is_installment) {
      if (!data.value) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Valueを入力してください',
          path: ['value'],
        });
      }
      if (!data.effective_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Effective Dateを入力してください',
          path: ['effective_date'],
        });
      }
    } else {
      if (!data.total_value) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '支払総額を入力してください',
          path: ['total_value'],
        });
      }
      if (!data.installment_count) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '分割回数を入力してください',
          path: ['installment_count'],
        });
      }
      if (!data.start_month) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '開始月を入力してください',
          path: ['start_month'],
        });
      }
      if (data.installment_count && data.installments.length !== data.installment_count) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '支払いスケジュールが分割回数と一致しません',
          path: ['installments'],
        });
      }
      // 均等割対象外の合計が支払総額以上でないかチェック
      const excludedTotal = data.installments
        .filter((i) => i.is_uniform_excluded)
        .reduce((sum, i) => sum + (i.value || 0), 0);
      if (data.total_value && excludedTotal >= data.total_value) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '均等割対象外の合計が支払総額以上です',
          path: ['installments'],
        });
      }
    }
  });

export type ResourceEntryFormValues = z.infer<typeof resourceEntryFormSchema>;
export type InstallmentResourceEntry = z.infer<typeof installmentResourceEntrySchema>;
