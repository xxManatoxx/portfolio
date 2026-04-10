import type { CategoryAllocation } from '@portfolio/api-contract';
import { describe, expect, it } from 'vitest';

import { aggregateCategoryAllocations } from '../utils/aggregateCategoryOutflows';


describe('aggregateCategoryAllocations', () => {
  it('4件以下はそのまま返す', () => {
    const allocations: CategoryAllocation[] = [
      { category_id: 'cat-1', category_name: 'Food', total_value: 100 },
      { category_id: 'cat-2', category_name: 'Rent', total_value: 500 },
    ];
    const { displayItems, totalValue } = aggregateCategoryAllocations(allocations);

    expect(displayItems).toEqual(allocations);
    expect(totalValue).toBe(600);
  });

  it('5件以上は上位4件 + その他に集約する', () => {
    const allocations: CategoryAllocation[] = [
      { category_id: 'cat-1', category_name: 'A', total_value: 1000 },
      { category_id: 'cat-2', category_name: 'B', total_value: 800 },
      { category_id: 'cat-3', category_name: 'C', total_value: 600 },
      { category_id: 'cat-4', category_name: 'D', total_value: 400 },
      { category_id: 'cat-5', category_name: 'E', total_value: 200 },
    ];
    const { displayItems, totalValue } = aggregateCategoryAllocations(allocations);

    expect(displayItems).toHaveLength(5);
    expect(displayItems[4].category_id).toBe('other');
    expect(totalValue).toBe(3000);
  });
});
