import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  formatDateTime,
  formatDateTimeAsDate,
  formatDay,
  formatMonth,
  getTodayJST,
  shiftMonth,
} from './date';

describe('getTodayJST', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('JST 0:00（UTC 前日 15:00）で JST の日付を返す', () => {
    // 2026-04-10 00:00 JST = 2026-04-09 15:00 UTC
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-09T15:00:00Z'));
    expect(getTodayJST()).toBe('2026-04-10');
  });

  it('JST 8:59（UTC 前日 23:59）で JST の日付を返す', () => {
    // 2026-04-10 08:59 JST = 2026-04-09 23:59 UTC
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-09T23:59:00Z'));
    expect(getTodayJST()).toBe('2026-04-10');
  });

  it('JST 9:00（UTC 同日 0:00）で JST の日付を返す', () => {
    // 2026-04-10 09:00 JST = 2026-04-10 00:00 UTC
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-10T00:00:00Z'));
    expect(getTodayJST()).toBe('2026-04-10');
  });

  it('通常の日中時間帯（JST 14:00）で正しい日付を返す', () => {
    // 2026-04-10 14:00 JST = 2026-04-10 05:00 UTC
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-10T05:00:00Z'));
    expect(getTodayJST()).toBe('2026-04-10');
  });
});

describe('formatDay', () => {
  it('ja ロケールで月/日形式を返す', () => {
    expect(formatDay('2026-04-03', 'ja')).toBe('4/3');
  });

  it('en ロケールで月/日形式を返す', () => {
    expect(formatDay('2026-12-25', 'en')).toBe('12/25');
  });

  it('月初・月末を正しくフォーマットする', () => {
    expect(formatDay('2026-01-01', 'ja')).toBe('1/1');
    expect(formatDay('2026-02-28', 'ja')).toBe('2/28');
  });
});

describe('formatMonth', () => {
  it("ja ロケールで '年月' 形式を返す", () => {
    expect(formatMonth('2026-04', 'ja')).toBe('2026年4月');
  });

  it('en ロケールで月名+年形式を返す', () => {
    expect(formatMonth('2026-04', 'en')).toBe('April 2026');
  });
});

describe('shiftMonth', () => {
  it('翌月に進む', () => {
    expect(shiftMonth('2026-04', 1)).toBe('2026-05');
  });

  it('前月に戻る', () => {
    expect(shiftMonth('2026-04', -1)).toBe('2026-03');
  });

  it('年を跨いで翌月に進む（12月→1月）', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });

  it('年を跨いで前月に戻る（1月→12月）', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
});

describe('formatDateTime', () => {
  it('ja ロケールで UTC を JST に変換して表示する', () => {
    // UTC 15:30 → JST 翌日 0:30
    const result = formatDateTime('2026-04-09T15:30:00Z', 'ja');
    expect(result).toContain('4');
    expect(result).toContain('10');
    expect(result).toContain('0:30');
  });

  it('en ロケールで UTC を JST に変換して表示する', () => {
    const result = formatDateTime('2026-04-09T03:00:00Z', 'en');
    // UTC 03:00 → JST 12:00
    expect(result).toContain('9');
    expect(result).toContain('12:00');
  });

  it('カスタムオプションを指定できる', () => {
    const result = formatDateTime('2026-04-09T15:30:00Z', 'ja', {
      year: undefined,
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Asia/Tokyo',
    });
    expect(result).toContain('10');
  });
});

describe('formatDateTimeAsDate', () => {
  it('ja ロケールで日付のみ表示する（時刻なし）', () => {
    const result = formatDateTimeAsDate('2026-04-09T15:30:00Z', 'ja');
    // UTC 15:30 → JST 4/10
    expect(result).toContain('2026');
    expect(result).toContain('4');
    expect(result).toContain('10');
    // 時刻が含まれないことを確認
    expect(result).not.toContain(':');
  });

  it('UTC 深夜の日付が JST で正しく翌日になる', () => {
    // UTC 2026-04-09 23:00 → JST 2026-04-10 08:00
    const result = formatDateTimeAsDate('2026-04-09T23:00:00Z', 'ja');
    expect(result).toContain('10');
  });
});
