'use client';

import { useDeleteApiV1ResourceGroupsId, useGetApiV1ResourceGroupsId } from '@portfolio/api-contract';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { ModalShell } from '@/components/ui/ModalShell';
import { usePathname, useRouter } from '@/i18n/navigation';

import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { ResourceEntryForm, type ResourceEntryFormMode } from './ResourceEntryForm';

interface ResourceEntryModalProps {
  mode: ResourceEntryFormMode;
  itemGroupId?: string;
  defaultDate?: string;
}

export function ResourceEntryModal({ mode, itemGroupId, defaultDate }: ResourceEntryModalProps) {
  const tModal = useTranslations('entries.modal');
  const tToast = useTranslations('entries.toast');
  const tCommon = useTranslations();

  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const MODAL_TITLES: Record<ResourceEntryFormMode, string> = {
    create: tModal('titleCreate'),
    view: tModal('titleDetail'),
    edit: tModal('titleEdit'),
  };

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data, isLoading } = useGetApiV1ResourceGroupsId(itemGroupId!, {
    query: { enabled: !!itemGroupId },
  });

  const deleteMutation = useDeleteApiV1ResourceGroupsId({
    mutation: {
      onSuccess: () => {
        toast.success(tToast('deleted'));
        handleClose();
      },
      onError: () => {
        toast.error(tToast('deleteFailed'));
      },
    },
  });

  const buildCleanUrl = (extra?: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('action');
    params.delete('item');
    params.delete('edit');
    params.delete('date');
    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        params.set(k, v);
      }
    }
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const handleClose = () => {
    router.replace(buildCleanUrl());
  };

  const handleEdit = () => {
    router.replace(buildCleanUrl({ edit: itemGroupId! }));
  };

  const handleDelete = () => {
    if (!itemGroupId) return;
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!itemGroupId) return;
    setIsDeleteConfirmOpen(false);
    deleteMutation.mutate({ id: itemGroupId });
  };

  const handleDeleteCancel = () => {
    setIsDeleteConfirmOpen(false);
  };

  const headerActions = mode === 'view' ? (
    <>
      <button
        type="button"
        onClick={handleEdit}
        className="rounded-lg px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
      >
        {tCommon('action.edit')}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleteMutation.isPending}
        className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
      >
        {tCommon('action.delete')}
      </button>
    </>
  ) : undefined;

  // データ読み込み中（詳細・編集時）
  if (itemGroupId && isLoading) {
    return (
      <ModalShell
        isOpen
        onClose={handleClose}
        title={MODAL_TITLES[mode]}
        closeLabel={tCommon('action.close')}
      >
        <div className="flex flex-1 items-center justify-center">
          <p className="text-sm text-zinc-500">{tCommon('loading')}</p>
        </div>
      </ModalShell>
    );
  }

  return (
    <>
      <ModalShell
        isOpen
        onClose={handleClose}
        title={MODAL_TITLES[mode]}
        closeLabel={tCommon('action.close')}
        headerActions={headerActions}
      >
        <ResourceEntryForm
          mode={mode}
          defaultDate={defaultDate}
          itemGroupId={itemGroupId}
          initialData={data}
          onSuccess={handleClose}
          onCancel={handleClose}
        />
      </ModalShell>
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        title={tCommon('confirm.deleteTitle')}
        message={tCommon('confirm.delete')}
        confirmLabel={tCommon('action.delete')}
        cancelLabel={tCommon('action.cancel')}
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </>
  );
}
