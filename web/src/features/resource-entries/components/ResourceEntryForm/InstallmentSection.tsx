'use client';

import { MethodType, type PaymentMethod } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';
import { Controller, useFormContext } from 'react-hook-form';

import { FormField } from '@/components/ui/FormField';
import { inputVariants } from '@/components/ui/formStyles';

import { useInstallmentCalc } from '../../hooks/useInstallmentCalc';
import { useResourceEntryFormSync } from '../../hooks/useResourceEntryFormSync';
import { type ResourceEntryFormValues } from '../../schemas/resourceEntryFormSchema';

/** 数値入力の文字列を整数に変換する。空文字列・非数値は undefined を返す */
function parseIntOrUndefined(value: string): number | undefined {
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? undefined : parsed;
}

interface InstallmentSectionProps {
  paymentMethods: PaymentMethod[];
}

export function InstallmentSection({ paymentMethods }: InstallmentSectionProps) {
  const t = useTranslations('entries.installment');
  const tForm = useTranslations('entries.form');

  const {
    register,
    control,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<ResourceEntryFormValues>();

  const itemType = watch('item_type');
  const paymentMethodId = watch('payment_method_id');
  const isInstallment = watch('is_installment');
  const watchedInstallments = watch('installments');

  const selectedPaymentMethod = paymentMethods.find((pm) => pm.id === paymentMethodId);
  const isInstitutionalBilling = selectedPaymentMethod?.method_type === MethodType.institutional_billing;

  const { onResourceEntryDateChange } = useResourceEntryFormSync(setValue, getValues, paymentMethods);
  const { installmentFields, resetInstallments, recalcValues } = useInstallmentCalc(
    control,
    getValues,
    setValue,
    selectedPaymentMethod,
  );

  return (
    <>
      {/* Installment Allocationトグル（OutflowかつInstitutional Billing選択時のみ） */}
      {itemType === 'allocation' && isInstitutionalBilling && (
        <Controller
          control={control}
          name="is_installment"
          render={({ field }) => (
            <div className="mb-4 flex items-center gap-3">
              <span
                id="installment-toggle-label"
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                {t('label')}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={field.value}
                aria-labelledby="installment-toggle-label"
                onClick={() => {
                  const next = !field.value;
                  field.onChange(next);
                  if (!next) {
                    setValue('installments', []);
                  } else {
                    resetInstallments();
                  }
                }}
                className={[
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  field.value ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-600',
                ].join(' ')}
              >
                <span
                  className={[
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    field.value ? 'translate-x-6' : 'translate-x-1',
                  ].join(' ')}
                />
              </button>
            </div>
          )}
        />
      )}

      {/* 通常時のValue・Effective Date（Installment AllocationOFF時のみ） */}
      {!isInstallment && (
        <>
          <Controller
            control={control}
            name="value"
            render={({ field }) => (
              <FormField label={tForm('value')} required error={errors.value?.message}>
                {(inputProps) => (
                  <input
                    type="number"
                    min={1}
                    step={1}
                    placeholder={tForm('valuePlaceholder')}
                    {...inputProps}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(parseIntOrUndefined(e.target.value))}
                    onWheel={(e) => e.currentTarget.blur()}
                    className={inputVariants()}
                  />
                )}
              </FormField>
            )}
          />

          {/* Effective Date（自動計算・表示専用） */}
          <FormField
            label={tForm('effectiveDate')}
            hint={t('effectiveDateHint')}
            error={errors.effective_date?.message}
          >
            {(inputProps) => (
              <input
                type="date"
                {...register('effective_date')}
                {...inputProps}
                disabled
                className={inputVariants({ variant: 'readonly' })}
              />
            )}
          </FormField>
        </>
      )}

      {/* Installment Allocation固有フィールド（Installment AllocationON時のみ） */}
      {isInstallment && (
        <>
          <Controller
            control={control}
            name="total_value"
            render={({ field }) => (
              <FormField
                label={t('totalValue')}
                required
                hint={t('totalValueHint')}
                error={errors.total_value?.message}
              >
                {(inputProps) => (
                  <input
                    type="number"
                    min={1}
                    step={1}
                    placeholder={t('totalValuePlaceholder')}
                    {...inputProps}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(parseIntOrUndefined(e.target.value))}
                    onBlur={recalcValues}
                    onWheel={(e) => e.currentTarget.blur()}
                    className={inputVariants()}
                  />
                )}
              </FormField>
            )}
          />

          {/* Installment回数・開始月（横並び） */}
          <div className="mb-4 flex gap-4">
            <div className="flex-1">
              <FormField
                label={t('count')}
                required
                hint={t('countHint')}
                error={errors.installment_count?.message}
              >
                {(inputProps) => (
                  <input
                    type="number"
                    min={1}
                    max={60}
                    step={1}
                    {...inputProps}
                    {...register('installment_count', { valueAsNumber: true })}
                    onBlur={resetInstallments}
                    onWheel={(e) => e.currentTarget.blur()}
                    className={inputVariants()}
                  />
                )}
              </FormField>
            </div>
            <div className="flex-1">
              <FormField
                label={t('startMonth')}
                required
                hint={t('startMonthHint')}
                error={errors.start_month?.message}
              >
                {(inputProps) => (
                  <input
                    type="month"
                    {...inputProps}
                    {...register('start_month')}
                    onBlur={resetInstallments}
                    className={inputVariants()}
                  />
                )}
              </FormField>
            </div>
          </div>

          {/* 支払いスケジュールテーブル */}
          {installmentFields.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {t('schedule')}
              </p>
              <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-zinc-600 dark:text-zinc-400">
                        {t('scheduleMonth')}
                      </th>
                      <th className="px-3 py-2 text-right font-medium text-zinc-600 dark:text-zinc-400">
                        {t('scheduleValue')}
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-zinc-600 dark:text-zinc-400">
                        {t('scheduleExclude')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700">
                    {installmentFields.map((field, i) => {
                      const isExcluded = watchedInstallments[i]?.is_uniform_excluded ?? false;
                      return (
                        <tr key={field.id}>
                          <td className="px-3 py-2 text-zinc-700 dark:text-zinc-300">
                            {field.effective_date.substring(0, 7)}
                            {i === 0 && (
                              <span className="ml-1 text-xs text-zinc-400">{t('fractionNote')}</span>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min={1}
                              step={1}
                              {...register(`installments.${i}.value`, { valueAsNumber: true })}
                              disabled={!isExcluded}
                              onBlur={isExcluded ? recalcValues : undefined}
                              onWheel={(e) => e.currentTarget.blur()}
                              className={
                                isExcluded
                                  ? 'w-full rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-2 py-1 text-right text-sm text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none'
                                  : 'w-full rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2 py-1 text-right text-sm text-zinc-500 dark:text-zinc-400 cursor-not-allowed'
                              }
                              aria-label={t('valueAriaLabel', { month: field.effective_date.substring(0, 7) })}
                            />
                          </td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              {...register(`installments.${i}.is_uniform_excluded`)}
                              onChange={(e) => {
                                register(`installments.${i}.is_uniform_excluded`).onChange(e);
                                recalcValues();
                              }}
                              className="h-4 w-4 accent-blue-600"
                              aria-label={t('excludeAriaLabel', { month: field.effective_date.substring(0, 7) })}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {errors.installments?.root && (
                <p aria-live="polite" className="mt-1 text-xs text-red-600">
                  {errors.installments.root.message}
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* Transaction Date */}
      <FormField label={tForm('entryDate')} required error={errors.entry_date?.message}>
        {(inputProps) => (
          <input
            type="date"
            {...inputProps}
            {...register('entry_date', {
              onChange: (e) => onResourceEntryDateChange(e.target.value),
            })}
            className={inputVariants()}
          />
        )}
      </FormField>
    </>
  );
}
