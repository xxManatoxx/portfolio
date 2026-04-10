'use client';

import type { ItemGroupResponse } from '@portfolio/api-contract';
import {
  useGetApiV1AllocationTags,
  useGetApiV1Categories,
  useGetApiV1Members,
  useGetApiV1PaymentMethods,
} from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider } from 'react-hook-form';

import { ConfirmDialog } from '../../../../components/ui/ConfirmDialog';
import { useResourceEntryFormState } from '../../hooks/useResourceEntryFormState';
import { useResourceEntryFormSubmit } from '../../hooks/useResourceEntryFormSubmit';
import { AdvancedOptionsSection } from './AdvancedOptionsSection';
import { BasicInfoSection } from './BasicInfoSection';
import { InstallmentSection } from './InstallmentSection';

export type ResourceEntryFormMode = 'create' | 'view' | 'edit';

interface ResourceEntryFormProps {
  mode: ResourceEntryFormMode;
  defaultDate?: string;
  itemGroupId?: string;
  initialData?: ItemGroupResponse;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ResourceEntryForm({
  mode,
  defaultDate,
  itemGroupId,
  initialData,
  onSuccess,
  onCancel,
}: ResourceEntryFormProps) {
  const t = useTranslations('entries.form');
  const tCommon = useTranslations();

  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false);

  const methods = useResourceEntryFormState(defaultDate, initialData);
  const {
    handleSubmit,
    formState: { isDirty },
  } = methods;

  const { onSubmit, isPending } = useResourceEntryFormSubmit(onSuccess, mode, itemGroupId);
  const disabled = mode === 'view';

  // マスタデータの一括取得（各セクションに props で渡す）
  const { data: categoriesData } = useGetApiV1Categories();
  const { data: paymentMethodsData } = useGetApiV1PaymentMethods();
  const { data: membersData } = useGetApiV1Members();
  const { data: allocationLabelsData } = useGetApiV1AllocationTags();

  const categories = categoriesData?.categories ?? [];
  const paymentMethods = (paymentMethodsData?.payment_methods ?? []).filter(
    (pm) => pm.archived_at === null,
  );
  const members = membersData?.members ?? [];
  const allocationTags = (allocationLabelsData?.allocation_tags ?? []).filter(
    (s) => s.archived_at === null,
  );

  const handleCancel = () => {
    if (isDirty) {
      setIsDiscardConfirmOpen(true);
      return;
    }
    onCancel();
  };

  const handleDiscardConfirm = () => {
    setIsDiscardConfirmOpen(false);
    onCancel();
  };

  const handleDiscardCancel = () => {
    setIsDiscardConfirmOpen(false);
  };

  const submitLabel = mode === 'edit' ? t('submitUpdate') : t('submitCreate');
  const pendingLabel = mode === 'edit' ? t('submittingUpdate') : t('submittingCreate');

  return (
    <FormProvider {...methods}>
      <form onSubmit={disabled ? undefined : handleSubmit(onSubmit)} noValidate>
        <fieldset disabled={disabled}>
          <BasicInfoSection
            categories={categories}
            paymentMethods={paymentMethods}
          />
          <InstallmentSection paymentMethods={paymentMethods} />
          <AdvancedOptionsSection
            defaultOpen={mode !== 'create'}
            members={members}
            allocationTags={allocationTags}
          />
        </fieldset>

        {/* アクションボタン（閲覧モードでは非表示） */}
        {!disabled && (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-600 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              {tCommon('action.cancel')}
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {isPending ? pendingLabel : submitLabel}
            </button>
          </div>
        )}
      </form>

      <ConfirmDialog
        isOpen={isDiscardConfirmOpen}
        title={tCommon('confirm.discardTitle')}
        message={tCommon('confirm.discardChanges')}
        confirmLabel={tCommon('action.close')}
        cancelLabel={tCommon('action.cancel')}
        onConfirm={handleDiscardConfirm}
        onCancel={handleDiscardCancel}
      />
    </FormProvider>
  );
}
