'use client';

import {
  type Category,
  type ItemStatus,
  type ItemType,
  type MethodType,
  type PaymentMethod,
} from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';
import { Controller, useFormContext } from 'react-hook-form';

import { FormField } from '@/components/ui/FormField';
import { inputVariants } from '@/components/ui/formStyles';

import { useResourceEntryFormSync } from '../../hooks/useResourceEntryFormSync';
import { type ResourceEntryFormValues } from '../../schemas/resourceEntryFormSchema';

interface BasicInfoSectionProps {
  categories: Category[];
  paymentMethods: PaymentMethod[];
}

export function BasicInfoSection({ categories: allCategories, paymentMethods }: BasicInfoSectionProps) {
  const t = useTranslations('entries.form');
  const tResourceEntries = useTranslations('entries');

  const {
    register,
    control,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<ResourceEntryFormValues>();

  const itemType = watch('item_type');
  const categories = allCategories.filter((c) => c.item_type === itemType);

  const { onItemTypeChange, onPaymentMethodChange } = useResourceEntryFormSync(
    setValue,
    getValues,
    paymentMethods,
  );

  return (
    <>
      {/* 種別 */}
      <Controller
        control={control}
        name="item_type"
        render={({ field }) => (
          <fieldset className="mb-4">
            <legend className="mb-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {t('itemType')}
              <span className="ml-1 text-red-500" aria-hidden="true">*</span>
              <span className="sr-only">{t('required')}</span>
            </legend>
            <div className="flex gap-4">
              {(['allocation', 'supply'] as const).map((type) => (
                <label key={type} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    value={type}
                    checked={field.value === type}
                    onChange={() => {
                      field.onChange(type);
                      onItemTypeChange(type);
                    }}
                    className="accent-blue-600"
                  />
                  <span className="text-sm">{tResourceEntries(`itemType.${type}` as `itemType.${ItemType}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      />

      {/* ステータス（種別の直下） */}
      <fieldset className="mb-4">
        <legend className="mb-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {t('status')}
          <span className="ml-1 text-red-500" aria-hidden="true">*</span>
          <span className="sr-only">{t('required')}</span>
        </legend>
        <div className="flex gap-4">
          {(['planned', 'committed'] as const).map((status) => (
            <label key={status} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                value={status}
                {...register('status')}
                className="accent-blue-600"
              />
              <span className="text-sm">{tResourceEntries(`itemStatus.${status}` as `itemStatus.${ItemStatus}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* ResourceEntry Name */}
      <FormField label={t('itemName')} required error={errors.name?.message}>
        {(inputProps) => (
          <input
            type="text"
            {...register('name')}
            {...inputProps}
            placeholder={t('itemNamePlaceholder')}
            className={inputVariants()}
          />
        )}
      </FormField>

      {/* カテゴリ */}
      <FormField label={t('category')} required error={errors.category_id?.message}>
        {(inputProps) => (
          <select {...register('category_id')} {...inputProps} className={inputVariants()}>
            <option value="">{t('selectPlaceholder')}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        )}
      </FormField>

      {/* Payment Method（Outflow時のみ） */}
      {itemType === 'allocation' && (
        <Controller
          control={control}
          name="payment_method_id"
          render={({ field }) => (
            <FormField label={t('paymentMethod')}>
              {(inputProps) => (
                <select
                  {...inputProps}
                  value={field.value ?? ''}
                  onChange={(e) => {
                    const val = e.target.value || undefined;
                    field.onChange(val);
                    onPaymentMethodChange(val);
                  }}
                  className={inputVariants()}
                >
                  <option value="">{t('selectPlaceholder')}</option>
                  {paymentMethods.map((pm) => (
                    <option key={pm.id} value={pm.id}>
                      {pm.name}（{tResourceEntries(`methodType.${pm.method_type}` as `methodType.${MethodType}`)}）
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          )}
        />
      )}
    </>
  );
}
