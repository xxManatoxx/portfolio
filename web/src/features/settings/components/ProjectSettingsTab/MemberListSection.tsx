'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { Member, MemberRole } from '@portfolio/api-contract';
import {
  getGetApiV1MembersQueryKey,
  usePatchApiV1MembersId,
  usePostApiV1Members,
} from '@portfolio/api-contract';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ModalShell } from '@/components/ui/ModalShell';
import { useTheme } from '@/hooks/useTheme';

import {
  type CreateMemberFormValues,
  createMemberSchema,
  type UpdateMemberFormValues,
  updateMemberSchema,
} from '../../schemas/memberFormSchema';

const MEMBER_ROLES: MemberRole[] = ['admin', 'editor', 'viewer'];

interface MemberListSectionProps {
  members: Member[];
}

export function MemberListSection({ members }: MemberListSectionProps) {
  const { theme } = useTheme();
  const t = useTranslations('settings.member');
  const tAction = useTranslations('action');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold ${theme.subtext}`}>{t('title')}</h2>
      <div className={`divide-y divide-white/10 rounded-lg ${theme.card}`}>
        {members.map((member) => (
          <div key={member.id} className="flex items-center justify-between p-4">
            <div>
              <p className={theme.text}>{member.name}</p>
              <p className={`text-xs ${theme.subtext}`}>
                {t(`role.${member.role}`)} ・ {t('userLink')}: {member.has_user ? t('hasUser') : t('noUser')}
              </p>
            </div>
            <button
              onClick={() => setEditingMember(member)}
              className={`text-sm ${theme.accent}`}
            >
              {tAction('edit')}
            </button>
          </div>
        ))}
        <div className="p-4">
          <button
            onClick={() => setAddModalOpen(true)}
            className={`text-sm ${theme.accent}`}
          >
            {t('addMember')}
          </button>
        </div>
      </div>

      {addModalOpen && (
        <AddMemberModal onClose={() => setAddModalOpen(false)} />
      )}
      {editingMember && (
        <EditMemberModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
        />
      )}
    </section>
  );
}

function AddMemberModal({ onClose }: { onClose: () => void }) {
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  const t = useTranslations('settings.member');
  const tAction = useTranslations('action');

  const { register, handleSubmit, formState: { errors } } = useForm<CreateMemberFormValues>({
    resolver: zodResolver(createMemberSchema) as any,
    defaultValues: { name: '', role: 'admin', email: '' },
  });

  const { mutate, isPending } = usePostApiV1Members({
    mutation: {
      onSuccess: () => {
        toast.success(t('toast.added'));
        queryClient.invalidateQueries({ queryKey: getGetApiV1MembersQueryKey() });
        onClose();
      },
      onError: () => {
        toast.error(t('toast.addFailed'));
      },
    },
  });

  const onSubmit = (values: CreateMemberFormValues) => {
    mutate({
      data: {
        name: values.name,
        role: values.role,
        email: values.email || undefined,
      },
    });
  };

  return (
    <ModalShell
      isOpen
      onClose={onClose}
      title={t('addModalTitle')}
      closeLabel={tAction('close')}
      size="sm"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="add-member-name" className={`block text-sm ${theme.subtext}`}>{t('nameLabel')}</label>
          <input
            id="add-member-name"
            {...register('name')}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'add-member-name-error' : undefined}
            className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
          />
          {errors.name && <p id="add-member-name-error" role="alert" className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="add-member-role" className={`block text-sm ${theme.subtext}`}>{t('roleLabel')}</label>
          <select
            id="add-member-role"
            {...register('role')}
            className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
          >
            {MEMBER_ROLES.map((role) => (
              <option key={role} value={role}>{t(`role.${role}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="add-member-email" className={`block text-sm ${theme.subtext}`}>{t('emailLabel')}</label>
          <input
            id="add-member-email"
            {...register('email')}
            type="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'add-member-email-error' : undefined}
            className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
          />
          {errors.email && <p id="add-member-email-error" role="alert" className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={`px-4 py-2 text-sm ${theme.subtext}`}>
            {tAction('cancel')}
          </button>
          <button type="submit" disabled={isPending} className={`px-4 py-2 text-sm ${theme.accent}`}>
            {isPending ? t('adding') : t('add')}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function EditMemberModal({ member, onClose }: { member: Member; onClose: () => void }) {
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  const t = useTranslations('settings.member');
  const tAction = useTranslations('action');

  const { register, handleSubmit, formState: { errors } } = useForm<UpdateMemberFormValues>({
    resolver: zodResolver(updateMemberSchema) as any,
    defaultValues: { name: member.name, role: member.role },
  });

  const { mutate, isPending } = usePatchApiV1MembersId({
    mutation: {
      onSuccess: () => {
        toast.success(t('toast.updated'));
        queryClient.invalidateQueries({ queryKey: getGetApiV1MembersQueryKey() });
        onClose();
      },
      onError: () => {
        toast.error(t('toast.updateFailed'));
      },
    },
  });

  const onSubmit = (values: UpdateMemberFormValues) => {
    mutate({ id: member.id, data: values });
  };

  return (
    <ModalShell
      isOpen
      onClose={onClose}
      title={t('editModalTitle')}
      closeLabel={tAction('close')}
      size="sm"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="edit-member-name" className={`block text-sm ${theme.subtext}`}>{t('nameLabel')}</label>
          <input
            id="edit-member-name"
            {...register('name')}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'edit-member-name-error' : undefined}
            className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
          />
          {errors.name && <p id="edit-member-name-error" role="alert" className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="edit-member-role" className={`block text-sm ${theme.subtext}`}>{t('roleLabel')}</label>
          <select
            id="edit-member-role"
            {...register('role')}
            className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
          >
            {MEMBER_ROLES.map((role) => (
              <option key={role} value={role}>{t(`role.${role}`)}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={`px-4 py-2 text-sm ${theme.subtext}`}>
            {tAction('cancel')}
          </button>
          <button type="submit" disabled={isPending} className={`px-4 py-2 text-sm ${theme.accent}`}>
            {isPending ? t('updating') : t('update')}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
