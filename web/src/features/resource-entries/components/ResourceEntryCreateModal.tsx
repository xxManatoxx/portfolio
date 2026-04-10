'use client';

import { useTranslations } from 'next-intl';

import { ModalShell } from '@/components/ui/ModalShell';
import { useRouter } from '@/i18n/navigation';

import { ResourceEntryForm } from './ResourceEntryForm';

interface ResourceEntryCreateModalProps {
  isOpen: boolean;
  defaultDate?: string;
}

export function ResourceEntryCreateModal({ isOpen, defaultDate }: ResourceEntryCreateModalProps) {
  const router = useRouter();
  const tModal = useTranslations('entries.modal');
  const tAction = useTranslations('action');

  const handleClose = () => {
    router.replace('/');
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={handleClose}
      title={tModal('titleCreate')}
      closeLabel={tAction('close')}
    >
      <ResourceEntryForm
        mode="create"
        defaultDate={defaultDate}
        onSuccess={handleClose}
        onCancel={handleClose}
      />
    </ModalShell>
  );
}
