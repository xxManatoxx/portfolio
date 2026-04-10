import type { PaymentMethod } from '@portfolio/api-contract';
import { useCallback } from 'react';
import {
  type Control,
  useFieldArray,
  type UseFormGetValues,
  type UseFormSetValue,
} from 'react-hook-form';

import { type ResourceEntryFormValues } from '../schemas/resourceEntryFormSchema';
import { calcInstallment, redistributeInstallments } from '../utils/calcInstallment';

/**
 * Installment Allocationスケジュールの管理フック。
 *
 * - installments の useFieldArray を管理する
 * - resetInstallments: Installment回数・開始月変更時。全スケジュールを均等割で再生成する。
 * - recalcValues: 支払総額変更時・均等割対象外チェック変更時。
 *   対象外行のValueを保持しつつ残額を対象行へ再Allocationする。
 * - いずれも onBlur タイミングで呼び出す（onChange でのリアルタイム変更は不安定なため）。
 */
export function useInstallmentCalc(
  control: Control<ResourceEntryFormValues>,
  getValues: UseFormGetValues<ResourceEntryFormValues>,
  setValue: UseFormSetValue<ResourceEntryFormValues>,
  selectedPaymentMethod: PaymentMethod | undefined,
) {
  const { fields, replace } = useFieldArray({ control, name: 'installments' });

  /** 回数・開始月が変わったときにスケジュールを全再生成する */
  const resetInstallments = useCallback(() => {
    const totalValue = getValues('total_value');
    const installmentCount = getValues('installment_count');
    const startMonth = getValues('start_month');
    const isInstallment = getValues('is_installment');
    const settlementDay = selectedPaymentMethod?.institutional_billing?.settlement_day;

    if (!isInstallment || !totalValue || !installmentCount || !startMonth || !settlementDay) return;

    const resource_entries = calcInstallment(totalValue, installmentCount, startMonth, settlementDay);
    replace(resource_entries);
  }, [getValues, replace, selectedPaymentMethod]);

  /** 支払総額・対象外チェック変更後に対象行のValueを再Allocationする */
  const recalcValues = useCallback(() => {
    const totalValue = getValues('total_value');
    const currentResourceEntries = getValues('installments');
    const isInstallment = getValues('is_installment');

    if (!isInstallment || !totalValue || currentResourceEntries.length === 0) return;

    const updated = redistributeInstallments(totalValue, currentResourceEntries);
    updated.forEach((item, i) => {
      setValue(`installments.${i}.value`, item.value, { shouldDirty: true });
    });
  }, [getValues, setValue]);

  return { installmentFields: fields, resetInstallments, recalcValues };
}
