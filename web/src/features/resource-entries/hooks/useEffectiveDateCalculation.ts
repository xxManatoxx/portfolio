/**
 * Institutional Card選択時にTransaction DateからEffective Dateを自動計算するユーティリティ・フック
 *
 * アルゴリズム:
 * 1. entryDate.day <= closingDay → billingMonth = entryDate 月
 * 2. entryDate.day > closingDay → billingMonth = entryDate 月 + 1
 * 3. effectiveDate = billingMonth + settlementOffsetMonths の settlementDay 日
 *
 * 例: entryDate=2026-04-01, closingDay=15, settlementOffsetMonths=1, settlementDay=10
 * → 1 <= 15 → billingMonth = 2026-04
 * → effectiveDate = 2026-05-10
 */

/**
 * Transaction DateとInstitutional Card設定からEffective Dateを計算する純粋関数
 */
export function calculateEffectiveDate(
  entryDate: string,
  closingDay: number,
  settlementOffsetMonths: number,
  settlementDay: number,
): string | null {
  if (!entryDate) return null;

  const date = new Date(entryDate);
  if (isNaN(date.getTime())) return null;

  const day = date.getDate();
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed

  // Transaction DateがSettlement Dateより大きい場合は翌月請求
  const billingMonthOffset = day > closingDay ? 1 : 0;

  // 反映月 = 請求月 + 支払月オフセット
  const totalMonthOffset = billingMonthOffset + settlementOffsetMonths;
  const effectiveMonth = month + totalMonthOffset;

  // 年をまたぐ場合の調整（負の月にも対応: JS の % は負を返しうるため二重剰余で正規化）
  const effectiveYear = year + Math.floor(effectiveMonth / 12);
  const effectiveMonthNormalized = ((effectiveMonth % 12) + 12) % 12;

  const yyyy = String(effectiveYear).padStart(4, '0');
  const mm = String(effectiveMonthNormalized + 1).padStart(2, '0');
  const dd = String(settlementDay).padStart(2, '0');

  return `${yyyy}-${mm}-${dd}`;
}
