import { describe, expect, it } from 'vitest';

import { formatCurrency, formatSignedCurrency } from '../utils/format';

describe('formatCurrency', () => {
  it('正のValueをカンマ区切りの円表示にする', () => {
    expect(formatCurrency(1250000)).toBe('¥1,250,000');
  });

  it('0円を表示する', () => {
    expect(formatCurrency(0)).toBe('¥0');
  });

  it('負のValueは絶対値で表示する', () => {
    expect(formatCurrency(-50000)).toBe('¥50,000');
  });

  it('小さいValueを表示する', () => {
    expect(formatCurrency(100)).toBe('¥100');
  });
});

describe('formatSignedCurrency', () => {
  it('正のValueにプラス符号を付ける', () => {
    expect(formatSignedCurrency(182000)).toBe('+¥182,000');
  });

  it('負のValueにマイナス符号を付ける', () => {
    expect(formatSignedCurrency(-50000)).toBe('-¥50,000');
  });

  it('0にプラス符号を付ける', () => {
    expect(formatSignedCurrency(0)).toBe('+¥0');
  });
});
