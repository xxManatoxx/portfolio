import { describe, expect,it } from 'vitest';

import { calcInstallment, redistributeInstallments } from '../../utils/calcInstallment';

describe('calcInstallment', () => {
  describe('基本動作', () => {
    it('均等割で分割する（割り切れる場合）', () => {
      const result = calcInstallment(120000, 3, '2026-04', 25);
      expect(result).toHaveLength(3);
      expect(result[0].value).toBe(40000);
      expect(result[1].value).toBe(40000);
      expect(result[2].value).toBe(40000);
    });

    it('割り切れない場合は端数を第1回に加算する', () => {
      // 100000 ÷ 3 = 33333.33... → base=33333, remainder=1
      const result = calcInstallment(100000, 3, '2026-04', 25);
      expect(result[0].value).toBe(33334); // 33333 + 1
      expect(result[1].value).toBe(33333);
      expect(result[2].value).toBe(33333);
      // 合計が元の総額と一致することを確認
      const total = result.reduce((sum, i) => sum + i.value, 0);
      expect(total).toBe(100000);
    });

    it('全回数の合計が total_value と一致する', () => {
      const totalValue = 77777;
      const result = calcInstallment(totalValue, 7, '2026-01', 10);
      const total = result.reduce((sum, i) => sum + i.value, 0);
      expect(total).toBe(totalValue);
    });
  });

  describe('effective_date の計算', () => {
    it('各回の effective_date を正しく生成する', () => {
      const result = calcInstallment(90000, 3, '2026-04', 25);
      expect(result[0].effective_date).toBe('2026-04-25');
      expect(result[1].effective_date).toBe('2026-05-25');
      expect(result[2].effective_date).toBe('2026-06-25');
    });

    it('年をまたぐ場合も正しく計算する', () => {
      const result = calcInstallment(60000, 3, '2026-11', 10);
      expect(result[0].effective_date).toBe('2026-11-10');
      expect(result[1].effective_date).toBe('2026-12-10');
      expect(result[2].effective_date).toBe('2027-01-10');
    });

    it('1月始まりで年またぎが発生しない場合', () => {
      const result = calcInstallment(120000, 12, '2026-01', 1);
      expect(result[0].effective_date).toBe('2026-01-01');
      expect(result[11].effective_date).toBe('2026-12-01');
    });

    it('月が1桁・日が1桁の場合もゼロ埋めする', () => {
      const result = calcInstallment(10000, 1, '2026-01', 5);
      expect(result[0].effective_date).toBe('2026-01-05');
    });
  });

  describe('is_uniform_excluded', () => {
    it('全回数の is_uniform_excluded は false で初期化される', () => {
      const result = calcInstallment(90000, 3, '2026-04', 25);
      expect(result.every((i) => i.is_uniform_excluded === false)).toBe(true);
    });
  });

  describe('エッジケース', () => {
    it('1回払いの場合は全額が1回目になる', () => {
      const result = calcInstallment(50000, 1, '2026-04', 20);
      expect(result).toHaveLength(1);
      expect(result[0].value).toBe(50000);
    });

    it('60回払いでも合計が一致する', () => {
      const totalValue = 600001; // 割り切れない大きな数
      const result = calcInstallment(totalValue, 60, '2026-01', 15);
      expect(result).toHaveLength(60);
      const total = result.reduce((sum, i) => sum + i.value, 0);
      expect(total).toBe(totalValue);
    });
  });
});

describe('redistributeInstallments', () => {
  const baseResourceEntries = [
    { effective_date: '2026-04-25', value: 40000, is_uniform_excluded: false },
    { effective_date: '2026-05-25', value: 40000, is_uniform_excluded: false },
    { effective_date: '2026-06-25', value: 40000, is_uniform_excluded: false },
  ];

  describe('均等割対象外なし', () => {
    it('全行に均等分配する', () => {
      const result = redistributeInstallments(120000, baseResourceEntries);
      expect(result[0].value).toBe(40000);
      expect(result[1].value).toBe(40000);
      expect(result[2].value).toBe(40000);
    });

    it('割り切れない場合は端数を先頭の対象行に加算する', () => {
      const result = redistributeInstallments(100000, baseResourceEntries);
      expect(result[0].value).toBe(33334);
      expect(result[1].value).toBe(33333);
      expect(result[2].value).toBe(33333);
      const total = result.reduce((sum, i) => sum + i.value, 0);
      expect(total).toBe(100000);
    });
  });

  describe('均等割対象外あり', () => {
    it('対象外行のValueを保持し、残額を対象行で均等分配する', () => {
      const resource_entries = [
        { effective_date: '2026-04-25', value: 50000, is_uniform_excluded: true },
        { effective_date: '2026-05-25', value: 35000, is_uniform_excluded: false },
        { effective_date: '2026-06-25', value: 35000, is_uniform_excluded: false },
      ];
      // 総額120000、対象外50000 → 残70000を2行で均等割
      const result = redistributeInstallments(120000, resource_entries);
      expect(result[0].value).toBe(50000); // 対象外は変更なし
      expect(result[1].value).toBe(35000);
      expect(result[2].value).toBe(35000);
      const total = result.reduce((sum, i) => sum + i.value, 0);
      expect(total).toBe(120000);
    });

    it('対象外が1行のみの場合に残額を1行に割り当てる', () => {
      const resource_entries = [
        { effective_date: '2026-04-25', value: 60000, is_uniform_excluded: true },
        { effective_date: '2026-05-25', value: 30000, is_uniform_excluded: false },
        { effective_date: '2026-06-25', value: 30000, is_uniform_excluded: false },
      ];
      const result = redistributeInstallments(120000, resource_entries);
      expect(result[0].value).toBe(60000);
      expect(result[1].value).toBe(30000);
      expect(result[2].value).toBe(30000);
    });
  });

  describe('エッジケース', () => {
    it('全行が対象外の場合は何も変更しない', () => {
      const resource_entries = [
        { effective_date: '2026-04-25', value: 40000, is_uniform_excluded: true },
        { effective_date: '2026-05-25', value: 40000, is_uniform_excluded: true },
        { effective_date: '2026-06-25', value: 40000, is_uniform_excluded: true },
      ];
      const result = redistributeInstallments(120000, resource_entries);
      expect(result).toEqual(resource_entries);
    });
  });
});
