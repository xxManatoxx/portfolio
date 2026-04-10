/**
 * 日時フォーマット・変換ユーティリティ
 *
 * API は UTC ISO 8601 で日時を返す。FE では以下の方針でローカライズする:
 * - date 型 (YYYY-MM-DD): TZ 変換不要。文字列のままパースして表示
 * - datetime 型 (ISO 8601 UTC): ユーザーの TZ に変換して表示
 */

const DEFAULT_TIMEZONE = 'Asia/Tokyo';

// ─── Date 型 (YYYY-MM-DD) ───────────────────────────────────

/**
 * 日本時間（JST / UTC+9）の今日の日付を YYYY-MM-DD 形式で返す。
 *
 * `new Date().toISOString()` は UTC 基準のため、日本時間 0〜8 時台に前日の日付を返すバグがある。
 * `sv-SE` ロケールは YYYY-MM-DD フォーマットを返すため、日本時間への変換に利用する。
 */
export function getTodayJST(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: DEFAULT_TIMEZONE });
}

/**
 * YYYY-MM-DD 形式の日付文字列を'4/3''4月3日'等のロケール対応表示に変換する。
 *
 * TZ 変換は行わない（date 型はカレンダー日付であり TZ の概念がないため）。
 * `T00:00:00` を付与してローカル TZ でのパースを防止する。
 */
export function formatDay(dateStr: string, locale: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return new Intl.DateTimeFormat(locale, {
    month: 'numeric',
    day: 'numeric',
  }).format(date);
}

/**
 * YYYY-MM 形式の月文字列を'2026年4月''April 2026'等のロケール対応表示に変換する。
 */
export function formatMonth(month: string, locale: string): string {
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 1, 1);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
  }).format(date);
}

/**
 * YYYY-MM 形式の月文字列を delta 分だけ加減算する。
 */
export function shiftMonth(month: string, delta: number): string {
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 1 + delta, 1);
  const y = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${mm}`;
}

// ─── DateTime 型 (ISO 8601 UTC) ─────────────────────────────

/**
 * ISO 8601 UTC 文字列をユーザーの TZ でローカライズして表示する。
 *
 * @example
 * formatDateTime("2026-04-09T15:30:00Z", "ja")
 * // → "2026/4/10 0:30"  (JST = UTC+9)
 *
 * formatDateTime("2026-04-09T15:30:00Z", "en")
 * // → "4/10/2026, 12:30 AM"
 */
export function formatDateTime(
  isoStr: string,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = new Date(isoStr);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: DEFAULT_TIMEZONE,
    ...options,
  }).format(date);
}

/**
 * ISO 8601 UTC 文字列をユーザーの TZ で日付のみ表示する（時刻なし）。
 *
 * @example
 * formatDateTimeAsDate("2026-04-09T15:30:00Z", "ja")
 * // → "2026/4/10"  (JST では翌日)
 */
export function formatDateTimeAsDate(
  isoStr: string,
  locale: string,
): string {
  const date = new Date(isoStr);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone: DEFAULT_TIMEZONE,
  }).format(date);
}
