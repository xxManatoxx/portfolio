/**
 * Valueを通貨形式にフォーマットする（例: ¥1,250,000 / $1,250,000）
 */
export function formatCurrency(value: number, locale = 'ja'): string {
  const symbol = locale === 'ja' ? '¥' : '$';
  return `${symbol}${Math.abs(value).toLocaleString('en-US')}`;
}

/**
 * Valueを符号付き通貨形式にフォーマットする（例: +¥182,000 / -¥50,000）
 */
export function formatSignedCurrency(value: number, locale = 'ja'): string {
  const sign = value >= 0 ? '+' : '-';
  return `${sign}${formatCurrency(value, locale)}`;
}
