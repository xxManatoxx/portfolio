'use client';

import { type AllocationTag, type Member } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { FormField } from '@/components/ui/FormField';
import { inputVariants, textareaVariants } from '@/components/ui/formStyles';

import { type ResourceEntryFormValues } from '../../schemas/resourceEntryFormSchema';

interface AdvancedOptionsSectionProps {
  defaultOpen?: boolean;
  members: Member[];
  allocationTags: AllocationTag[];
}

export function AdvancedOptionsSection({
  defaultOpen = false,
  members,
  allocationTags,
}: AdvancedOptionsSectionProps) {
  const t = useTranslations('entries.form');

  const [showAdvanced, setShowAdvanced] = useState(defaultOpen);

  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<ResourceEntryFormValues>();

  const itemType = watch('item_type');

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setShowAdvanced((v) => !v)}
        aria-expanded={showAdvanced}
        className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={['h-4 w-4 transition-transform', showAdvanced ? 'rotate-180' : ''].join(' ')}
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
            clipRule="evenodd"
          />
        </svg>
        {t('advancedOptions')}
      </button>

      {showAdvanced && (
        <div className="mt-3 space-y-0">
          {/* Label（Outflow時のみ） */}
          {itemType === 'allocation' && (
            <FormField label={t('label')}>
              {(inputProps) => (
                <select
                  {...register('allocation_tag_id')}
                  {...inputProps}
                  className={inputVariants()}
                >
                  <option value="">{t('labelNone')}</option>
                  {allocationTags.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          )}

          {/* メンバー */}
          <FormField label={t('member')}>
            {(inputProps) => (
              <select {...register('member_id')} {...inputProps} className={inputVariants()}>
                <option value="">{t('memberNone')}</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          {/* メモ */}
          <FormField label={t('memo')} error={errors.memo?.message}>
            {(inputProps) => (
              <textarea
                {...register('memo')}
                {...inputProps}
                rows={3}
                placeholder={t('memoPlaceholder')}
                className={textareaVariants()}
              />
            )}
          </FormField>
        </div>
      )}
    </div>
  );
}
