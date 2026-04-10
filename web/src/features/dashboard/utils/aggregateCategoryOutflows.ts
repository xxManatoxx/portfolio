import type { CategoryAllocation } from '@portfolio/api-contract';

const MAX_DISPLAY_COUNT = 4;

/** 'その他'カテゴリの識別キー。呼び出し元で翻訳に使用する */
export const OTHER_CATEGORY_KEY = '__other__';

/**
 * カテゴリ別配分を表示用に集約する（上位4件 + その他）
 * 'その他'の category_name には OTHER_CATEGORY_KEY を設定する。
 * 表示名の翻訳は呼び出し元で行う。
 */
export function aggregateCategoryAllocations(allocations: CategoryAllocation[]) {
  const totalValue = allocations.reduce((sum, e) => sum + e.total_value, 0);

  if (allocations.length <= MAX_DISPLAY_COUNT) {
    return { displayItems: allocations, totalValue };
  }

  const top = allocations.slice(0, MAX_DISPLAY_COUNT);
  const otherValue = allocations.slice(MAX_DISPLAY_COUNT).reduce((sum, e) => sum + e.total_value, 0);
  const displayItems: CategoryAllocation[] = [
    ...top,
    { category_id: 'other', category_name: OTHER_CATEGORY_KEY, total_value: otherValue },
  ];

  return { displayItems, totalValue };
}
