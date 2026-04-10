import { describe, expect, it } from 'vitest';

import { parseEnum } from './parseSearchParam';

const VALID_VALUES = ['supply', 'allocation'] as const;

describe('parseEnum', () => {
  describe('有効な値が渡された場合', () => {
    it('supply を返す', () => {
      expect(parseEnum('supply', VALID_VALUES, 'supply')).toBe('supply');
    });

    it('allocation を返す', () => {
      expect(parseEnum('allocation', VALID_VALUES, 'supply')).toBe('allocation');
    });
  });

  describe('不正な値が渡された場合', () => {
    it('fallback を返す', () => {
      expect(parseEnum('invalid', VALID_VALUES, 'supply')).toBe('supply');
    });

    it('空文字列は fallback を返す', () => {
      expect(parseEnum('', VALID_VALUES, 'supply')).toBe('supply');
    });
  });

  describe('undefined / null が渡された場合', () => {
    it('undefined は fallback を返す', () => {
      expect(parseEnum(undefined, VALID_VALUES, 'supply')).toBe('supply');
    });

    it('null は fallback を返す', () => {
      expect(parseEnum(null, VALID_VALUES, 'supply')).toBe('supply');
    });
  });

  describe('undefined fallback の場合', () => {
    it('有効な値が渡されればその値を返す', () => {
      expect(parseEnum('allocation', VALID_VALUES, undefined)).toBe('allocation');
    });

    it('不正な値が渡されれば undefined を返す', () => {
      expect(parseEnum('invalid', VALID_VALUES, undefined)).toBeUndefined();
    });

    it('undefined が渡されれば undefined を返す', () => {
      expect(parseEnum(undefined, VALID_VALUES, undefined)).toBeUndefined();
    });
  });
});
