import { MethodType, type PaymentMethod } from '@portfolio/api-contract';
import { useCallback } from 'react';
import type { UseFormGetValues, UseFormSetValue } from 'react-hook-form';

import { type ResourceEntryFormValues } from '../schemas/resourceEntryFormSchema';
import { calculateEffectiveDate } from './useEffectiveDateCalculation';

/**
 * ResourceEntryフォームの連動ロジックを onChange ハンドラーとして提供する。
 * useEffect を使わず、各フィールドの onChange に登録して副作用を起こす。
 *
 * - onItemTypeChange: 種別変更時にカテゴリ・Payment Method・Labelをクリア
 * - onPaymentMethodChange: Payment Method変更時にEffective Date・start_month を再計算、Institutional Card以外ならInstallment AllocationをOFF
 * - onResourceEntryDateChange: Transaction Date変更時にEffective Dateを連動（Institutional Card: Settlement Date計算、それ以外: Transaction Dateと同日）
 */
export function useResourceEntryFormSync(
  setValue: UseFormSetValue<ResourceEntryFormValues>,
  getValues: UseFormGetValues<ResourceEntryFormValues>,
  paymentMethods: PaymentMethod[],
) {
  const onItemTypeChange = useCallback(
    (type: ResourceEntryFormValues['item_type']) => {
      if (type === 'supply') {
        setValue('payment_method_id', undefined, { shouldDirty: true });
        setValue('allocation_tag_id', undefined, { shouldDirty: true });
      }
      setValue('category_id', '', { shouldDirty: true });
    },
    [setValue],
  );

  const onPaymentMethodChange = useCallback(
    (id: string | undefined) => {
      const pm = paymentMethods.find((p) => p.id === id);
      const isInstitutionalBilling = pm?.method_type === MethodType.institutional_billing;

      if (!isInstitutionalBilling) {
        if (getValues('is_installment')) {
          setValue('is_installment', false, { shouldDirty: true });
          setValue('installments', [], { shouldDirty: true });
        }
        setValue('effective_date', getValues('entry_date'), { shouldDirty: true });
        setValue('start_month', undefined, { shouldDirty: true });
        return;
      }

      const settings = pm!.institutional_billing;
      if (!settings) return;

      const calculated = calculateEffectiveDate(
        getValues('entry_date'),
        settings.closing_day,
        settings.settlement_offset_months,
        settings.settlement_day,
      );
      if (calculated) {
        setValue('effective_date', calculated, { shouldDirty: true });
        setValue('start_month', calculated.substring(0, 7), { shouldDirty: true });
      }
    },
    [setValue, getValues, paymentMethods],
  );

  const onResourceEntryDateChange = useCallback(
    (date: string) => {
      const pmId = getValues('payment_method_id');
      const pm = paymentMethods.find((p) => p.id === pmId);

      if (pm?.method_type === MethodType.institutional_billing && pm.institutional_billing) {
        const { closing_day, settlement_offset_months, settlement_day } = pm.institutional_billing;
        const calculated = calculateEffectiveDate(date, closing_day, settlement_offset_months, settlement_day);
        if (calculated) {
          setValue('effective_date', calculated, { shouldDirty: true });
          setValue('start_month', calculated.substring(0, 7), { shouldDirty: true });
        }
        return;
      }

      // Institutional Card以外・未選択の場合: Transaction Date = Effective Date
      setValue('effective_date', date, { shouldDirty: true });
    },
    [setValue, getValues, paymentMethods],
  );

  return { onItemTypeChange, onPaymentMethodChange, onResourceEntryDateChange };
}
