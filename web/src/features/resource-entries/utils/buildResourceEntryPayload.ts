import type { CreateItemGroupRequest, CreateItemItem } from '@portfolio/api-contract';

import type { ResourceEntryFormValues } from '../schemas/resourceEntryFormSchema';

/**
 * フォーム値から API リクエスト用 items 配列を構築する。
 *
 * Installment Allocation時: installments[] の各要素のValueをそのまま items に変換する。
 * 通常時: value の単一エントリを返す。
 *
 * effective_date は BE が payment_method から自動計算するため、送信しない。
 */
export function buildResourceEntryPayload(values: ResourceEntryFormValues): CreateItemItem[] {
  const {
    item_type,
    category_id,
    entry_date,
    payment_method_id,
    status,
    allocation_tag_id,
    member_id,
    memo,
    is_installment,
    value,
    installments,
  } = values;

  const commonFields = {
    item_type,
    category_id,
    entry_date,
    status,
    ...(payment_method_id ? { payment_method_id } : {}),
    ...(allocation_tag_id ? { allocation_tag_id } : {}),
    ...(member_id ? { member_id } : {}),
    ...(memo ? { memo } : {}),
  };

  if (is_installment) {
    return installments.map((item) => ({
      ...commonFields,
      value: item.value,
    }));
  }

  return [{ ...commonFields, value: value! }];
}
