import type { InstallmentResourceEntry } from '../schemas/resourceEntryFormSchema';

/**
 * Installment Allocationスケジュールを均等割で生成する（初回生成・回数変更時）。
 *
 * - 各回のValueは `Math.floor(均等割)` に切り捨て
 * - 端数（余り）は第1回に加算する（安全側：早期に多く引き落とす）
 * - 均等割対象外フラグは全回 false で初期化する
 */
export function calcInstallment(
  totalValue: number,
  installmentCount: number,
  startMonth: string, // yyyy-MM
  settlementDay: number,
): InstallmentResourceEntry[] {
  const base = Math.floor(totalValue / installmentCount);
  const remainder = totalValue - base * installmentCount;

  const [startYear, startMonthNum] = startMonth.split('-').map(Number);

  return Array.from({ length: installmentCount }, (_, i) => {
    const totalMonths = startMonthNum - 1 + i;
    const y = startYear + Math.floor(totalMonths / 12);
    const m = (totalMonths % 12) + 1;
    const effectiveDate = `${y}-${String(m).padStart(2, '0')}-${String(settlementDay).padStart(2, '0')}`;

    const value = i === 0 ? base + remainder : base;

    return { effective_date: effectiveDate, value, is_uniform_excluded: false };
  });
}

/**
 * 均等割対象外の行を保持しつつ、対象行のValueを再Allocationする。
 *
 * - 対象外行のValue合計を総額から差し引き、残額を対象行で均等割
 * - 端数は対象行の先頭に加算する（安全側）
 * - 対象行が 0 件の場合は全行を変更しない（手動調整モード）
 */
export function redistributeInstallments(
  totalValue: number,
  currentResourceEntries: InstallmentResourceEntry[],
): InstallmentResourceEntry[] {
  const excludedSum = currentResourceEntries
    .filter((item) => item.is_uniform_excluded)
    .reduce((sum, item) => sum + item.value, 0);

  const variableResourceEntries = currentResourceEntries.filter((item) => !item.is_uniform_excluded);
  if (variableResourceEntries.length === 0) return currentResourceEntries;

  const remaining = totalValue - excludedSum;
  const base = Math.floor(remaining / variableResourceEntries.length);
  const remainder = remaining - base * variableResourceEntries.length;

  let firstVariable = true;
  return currentResourceEntries.map((item) => {
    if (item.is_uniform_excluded) return item;
    const value = firstVariable ? base + remainder : base;
    firstVariable = false;
    return { ...item, value };
  });
}
