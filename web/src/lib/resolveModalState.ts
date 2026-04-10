import type { ResourceEntryFormMode } from '@/features/resource-entries/components/ResourceEntryForm';

interface ModalSearchParams {
  action?: string;
  date?: string;
  item?: string;
  edit?: string;
}

interface ModalState {
  isOpen: boolean;
  mode: ResourceEntryFormMode;
  itemGroupId?: string;
  defaultDate?: string;
}

/**
 * searchParams からモーダルの状態を導出する。
 * 優先順位: edit > item > action=new > 閉じた状態
 */
export function resolveModalState(params: ModalSearchParams): ModalState {
  if (params.edit) {
    return { isOpen: true, mode: 'edit', itemGroupId: params.edit };
  }
  if (params.item) {
    return { isOpen: true, mode: 'view', itemGroupId: params.item };
  }
  if (params.action === 'new') {
    return { isOpen: true, mode: 'create', defaultDate: params.date };
  }
  return { isOpen: false, mode: 'create' };
}
