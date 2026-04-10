import { usePatchApiV1ResourceGroupsId, usePostApiV1ResourceGroups } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import type { ResourceEntryFormMode } from '../components/ResourceEntryForm';
import { type ResourceEntryFormValues } from '../schemas/resourceEntryFormSchema';
import { buildResourceEntryPayload } from '../utils/buildResourceEntryPayload';

/**
 * ResourceEntry登録・更新のミューテーションと onSubmit ハンドラーを提供する。
 * mode=create: POST /api/v1/resource_groups
 * mode=edit:   PATCH /api/v1/resource_groups/:id
 */
export function useResourceEntryFormSubmit(onSuccess: () => void, mode: ResourceEntryFormMode, itemGroupId?: string) {
  const t = useTranslations('entries.toast');

  const createMutation = usePostApiV1ResourceGroups({
    mutation: {
      onSuccess: () => {
        toast.success(t('created'));
        onSuccess();
      },
      onError: () => {
        toast.error(t('createFailed'));
      },
    },
  });

  const updateMutation = usePatchApiV1ResourceGroupsId({
    mutation: {
      onSuccess: () => {
        toast.success(t('updated'));
        onSuccess();
      },
      onError: () => {
        toast.error(t('updateFailed'));
      },
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = (values: ResourceEntryFormValues) => {
    const items = buildResourceEntryPayload(values);
    const payload = { name: values.name, items };

    if (mode === 'edit' && itemGroupId) {
      updateMutation.mutate({ id: itemGroupId, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  return { onSubmit, isPending };
}
