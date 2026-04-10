'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  getGetApiV1MembersQueryKey,
  usePatchApiV1ProjectsCurrent,
} from '@portfolio/api-contract';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useTheme } from '@/hooks/useTheme';

import {
  type ProjectNameFormValues,
  projectNameSchema,
} from '../../schemas/projectNameSchema';

interface ProjectNameSectionProps {
  initialName: string;
}

export function ProjectNameSection({ initialName }: ProjectNameSectionProps) {
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  const t = useTranslations('settings.project');
  const tAction = useTranslations('action');
  const [isEditing, setIsEditing] = useState(false);
  const [currentName, setCurrentName] = useState(initialName);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProjectNameFormValues>({
    resolver: zodResolver(projectNameSchema),
    defaultValues: { name: currentName },
  });

  const { mutate, isPending } = usePatchApiV1ProjectsCurrent({
    mutation: {
      onSuccess: (data) => {
        setCurrentName(data.name);
        setIsEditing(false);
        toast.success(t('toast.nameUpdated'));
        queryClient.invalidateQueries({ queryKey: getGetApiV1MembersQueryKey() });
      },
      onError: () => {
        toast.error(t('toast.nameUpdateFailed'));
      },
    },
  });

  const onSubmit = (values: ProjectNameFormValues) => {
    mutate({ data: values });
  };

  const onCancel = () => {
    setIsEditing(false);
    reset({ name: currentName });
  };

  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold ${theme.subtext}`}>{t('info')}</h2>
      <div className={`rounded-lg p-4 ${theme.card}`}>
        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
            <input
              {...register('name')}
              className={`flex-1 rounded border bg-transparent px-2 py-1 ${theme.text}`}
              aria-label={t('nameLabel')}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'project-name-error' : undefined}
              autoFocus
            />
            <button
              type="submit"
              disabled={isPending}
              className={`rounded px-3 py-1 text-sm ${theme.accent}`}
            >
              {isPending ? tAction('saving') : tAction('save')}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className={`rounded px-3 py-1 text-sm ${theme.subtext}`}
            >
              {tAction('cancel')}
            </button>
          </form>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs ${theme.subtext}`}>{t('name')}</p>
              <p className={`text-base ${theme.text}`}>{currentName}</p>
            </div>
            <button
              onClick={() => setIsEditing(true)}
              className={`text-sm ${theme.accent}`}
            >
              {tAction('edit')}
            </button>
          </div>
        )}
        {errors.name && (
          <p id="project-name-error" role="alert" className="mt-1 text-sm text-red-400">{errors.name.message}</p>
        )}
      </div>
    </section>
  );
}
