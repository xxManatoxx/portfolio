import { describe, expect,it } from 'vitest';

import { calculateEffectiveDate } from '../../hooks/useEffectiveDateCalculation';

describe('calculateEffectiveDate', () => {
  describe('Transaction DateがSettlement Date以下の場合（当月請求）', () => {
    it('Deferred Payment: 2026-04-01, Settlement Date15, オフセット1, Due Date10 → 2026-05-10', () => {
      const result = calculateEffectiveDate('2026-04-01', 15, 1, 10);
      expect(result).toBe('2026-05-10');
    });

    it('当月払い: 2026-04-01, Settlement Date15, オフセット0, Due Date25 → 2026-04-25', () => {
      const result = calculateEffectiveDate('2026-04-01', 15, 0, 25);
      expect(result).toBe('2026-04-25');
    });

    it('翌々月払い: 2026-04-15, Settlement Date15, オフセット2, Due Date5 → 2026-06-05', () => {
      const result = calculateEffectiveDate('2026-04-15', 15, 2, 5);
      expect(result).toBe('2026-06-05');
    });
  });

  describe('Transaction DateがSettlement Dateより大きい場合（翌月請求）', () => {
    it('2026-04-16, Settlement Date15, オフセット1, Due Date10 → 2026-06-10', () => {
      const result = calculateEffectiveDate('2026-04-16', 15, 1, 10);
      expect(result).toBe('2026-06-10');
    });

    it('2026-04-30, Settlement Date15, オフセット0, Due Date25 → 2026-05-25', () => {
      const result = calculateEffectiveDate('2026-04-30', 15, 0, 25);
      expect(result).toBe('2026-05-25');
    });
  });

  describe('月末をまたぐ場合', () => {
    it('12月購入・Deferred Payment: 2026-12-01, Settlement Date15, オフセット1, Due Date10 → 2027-01-10', () => {
      const result = calculateEffectiveDate('2026-12-01', 15, 1, 10);
      expect(result).toBe('2027-01-10');
    });

    it('12月末購入・翌月請求・Deferred Payment: 2026-12-31, Settlement Date15, オフセット1, Due Date10 → 2027-02-10', () => {
      const result = calculateEffectiveDate('2026-12-31', 15, 1, 10);
      expect(result).toBe('2027-02-10');
    });
  });

  describe('不正な入力', () => {
    it('entryDate が空文字の場合は null を返す', () => {
      const result = calculateEffectiveDate('', 15, 1, 10);
      expect(result).toBeNull();
    });

    it('不正な日付形式の場合は null を返す', () => {
      const result = calculateEffectiveDate('invalid-date', 15, 1, 10);
      expect(result).toBeNull();
    });
  });
});
