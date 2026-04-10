import { zodResolver } from '@hookform/resolvers/zod';
import type { ItemGroupResponse, ItemInGroup } from '@portfolio/api-contract';
import { type Resolver, useForm, type UseFormReturn } from 'react-hook-form';

import { getTodayJST } from '@/lib/date';

import { resourceEntryFormSchema, type ResourceEntryFormValues } from '../schemas/resourceEntryFormSchema';

/**
 * ResourceEntryフォームの useForm 初期化。
 * 新規作成時はデフォルト値、編集・閲覧時は initialData からデフォルト値を構築する。
 */
export function useResourceEntryFormState(
  defaultDate?: string,
  initialData?: ItemGroupResponse,
): UseFormReturn<ResourceEntryFormValues> {
  const initialDate = defaultDate ?? getTodayJST();

  const defaultValues = initialData
    ? buildDefaultValuesFromResponse(initialData)
    : {
      item_type: 'allocation' as const,
      name: '',
      category_id: '',
      status: 'planned' as const,
      entry_date: initialDate,
      effective_date: initialDate,
      is_installment: false,
      installments: [] as { effective_date: string; value: number; is_uniform_excluded: boolean }[],
    };

  return useForm<ResourceEntryFormValues>({
    // zodResolver の推論型と ResourceEntryFormValues が一致しない（superRefine + default により
    // input/output 型が分岐するため）。型引数・satisfies では解決できないため型アサーションを使用
    resolver: zodResolver(resourceEntryFormSchema) as Resolver<ResourceEntryFormValues>,
    defaultValues,
  });
}

function buildDefaultValuesFromResponse(data: ItemGroupResponse): ResourceEntryFormValues {
  const items = data.items;
  const isInstallment = items.length > 1;
  const first = items[0];

  const base: ResourceEntryFormValues = {
    item_type: first.item_type,
    name: data.name,
    category_id: first.category?.id ?? '',
    entry_date: first.entry_date,
    payment_method_id: first.payment_method?.id ?? undefined,
    status: first.status,
    allocation_tag_id: first.allocation_tag?.id ?? undefined,
    member_id: first.member?.id ?? undefined,
    memo: first.memo ?? undefined,
    is_installment: isInstallment,
    installments: [],
  };

  if (isInstallment) {
    base.total_value = items.reduce((sum: number, e: ItemInGroup) => sum + e.value, 0);
    base.installment_count = items.length;
    base.start_month = first.effective_date.substring(0, 7);
    base.installments = items.map((e: ItemInGroup) => ({
      effective_date: e.effective_date,
      value: e.value,
      is_uniform_excluded: false,
    }));
  } else {
    base.value = first.value;
    base.effective_date = first.effective_date;
  }

  return base;
}
