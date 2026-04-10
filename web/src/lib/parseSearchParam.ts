/**
 * searchParams から受け取った文字列を、許可された値リストに照合してパースする。
 * 不正な値・undefined・null の場合は fallback を返す。
 */
export function parseEnum<T extends string>(
  value: string | null | undefined,
  validValues: readonly T[],
  fallback: T,
): T;
export function parseEnum<T extends string>(
  value: string | null | undefined,
  validValues: readonly T[],
  fallback: undefined,
): T | undefined;
export function parseEnum<T extends string>(
  value: string | null | undefined,
  validValues: readonly T[],
  fallback: T | undefined,
): T | undefined {
  if (value != null && (validValues as readonly string[]).includes(value)) {
    return value as T;
  }
  return fallback;
}
