import { describe, expect, it } from 'vitest';

import { createMemberSchema, updateMemberSchema } from '../../schemas/memberFormSchema';

describe('createMemberSchema', () => {
  const validBase = { name: '山田太郎', role: 'admin' as const };

  it('有効なデータで通過する', () => {
    expect(createMemberSchema.safeParse(validBase).success).toBe(true);
  });

  it('名前が空の場合はエラーになる', () => {
    const result = createMemberSchema.safeParse({ ...validBase, name: '' });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('name');
  });

  it('名前が51文字以上の場合はエラーになる', () => {
    const result = createMemberSchema.safeParse({ ...validBase, name: 'あ'.repeat(51) });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('name');
  });

  it('role を省略した場合はデフォルト admin が使われる', () => {
    const result = createMemberSchema.safeParse({ name: '山田太郎' });
    expect.assert(result.success);
    expect(result.data.role).toBe('admin');
  });

  it('email が有効な場合は通過する', () => {
    const result = createMemberSchema.safeParse({ ...validBase, email: 'taro@example.com' });
    expect(result.success).toBe(true);
  });

  it('email が空文字の場合は通過する', () => {
    const result = createMemberSchema.safeParse({ ...validBase, email: '' });
    expect(result.success).toBe(true);
  });

  it('email が不正形式の場合はエラーになる', () => {
    const result = createMemberSchema.safeParse({ ...validBase, email: 'not-email' });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('email');
  });
});

describe('updateMemberSchema', () => {
  const validBase = { name: '山田太郎', role: 'editor' as const };

  it('有効なデータで通過する', () => {
    expect(updateMemberSchema.safeParse(validBase).success).toBe(true);
  });

  it('無効なロールの場合はエラーになる', () => {
    const result = updateMemberSchema.safeParse({ ...validBase, role: 'superadmin' });
    expect.assert(!result.success);
    expect(result.error.issues.map((i) => i.path[0])).toContain('role');
  });
});
