import { z } from 'zod';

export const projectNameSchema = z.object({
  name: z
    .string()
    .min(1, 'Project System Nameを入力してください')
    .max(50, 'Project System Nameは50文字以内で入力してください'),
});

export type ProjectNameFormValues = z.infer<typeof projectNameSchema>;
