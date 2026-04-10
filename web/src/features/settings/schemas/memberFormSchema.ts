import { z } from 'zod';

const memberRoleSchema = z.enum(['admin', 'editor', 'viewer']);

export const createMemberSchema = z.object({
  name: z
    .string()
    .min(1, 'メンバー名を入力してください')
    .max(50, 'メンバー名は50文字以内で入力してください'),
  role: memberRoleSchema.default('admin'),
  email: z
    .string()
    .email('有効なメールアドレスを入力してください')
    .optional()
    .or(z.literal('')),
});

export type CreateMemberFormValues = z.infer<typeof createMemberSchema>;

export const updateMemberSchema = z.object({
  name: z
    .string()
    .min(1, 'メンバー名を入力してください')
    .max(50, 'メンバー名は50文字以内で入力してください'),
  role: memberRoleSchema,
});

export type UpdateMemberFormValues = z.infer<typeof updateMemberSchema>;
