import { describe, expect, it } from 'vitest';

import { projectNameSchema } from '../../schemas/projectNameSchema';

const validBase = { name: '佐藤家のProject Dashboard' };

describe('projectNameSchema', () => {
  it('有効なProject System Nameで通過する', () => {
    expect(projectNameSchema.safeParse(validBase).success).toBe(true);
  });

  it('空文字の場合はエラーになる', () => {
    const result = projectNameSchema.safeParse({ name: '' });
    expect.assert(!result.success);
    expect(result.error.issues[0].message).toBe('Project System Nameを入力してください');
  });

  it('51文字以上の場合はエラーになる', () => {
    const result = projectNameSchema.safeParse({ name: 'あ'.repeat(51) });
    expect.assert(!result.success);
    expect(result.error.issues[0].message).toBe('Project System Nameは50文字以内で入力してください');
  });

  it('50文字ちょうどは通過する', () => {
    expect(projectNameSchema.safeParse({ name: 'あ'.repeat(50) }).success).toBe(true);
  });
});
