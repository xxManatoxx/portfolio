'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { Member, OperationalOverheadUnit } from '@portfolio/api-contract';
import {
  getGetApiV1MembersQueryKey,
  useGetApiV1MembersMemberIdServiceAgreement,
  usePatchApiV1MembersMemberIdServiceAgreement,
  usePostApiV1MembersMemberIdServiceAgreement,
} from '@portfolio/api-contract';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ModalShell } from '@/components/ui/ModalShell';
import { useTheme } from '@/hooks/useTheme';

import {
  type ServiceAgreementFormValues,
  workContractFormSchema,
} from '../../schemas/workContractFormSchema';

interface ServiceAgreementSectionProps {
  members: Member[];
}

const OFFSET_KEYS: Record<number, 'current' | 'next' | 'twoMonthsLater'> = {
  0: 'current',
  1: 'next',
  2: 'twoMonthsLater',
};
const FEE_UNITS: OperationalOverheadUnit[] = ['daily', 'monthly'];

export function ServiceAgreementSection({ members }: ServiceAgreementSectionProps) {
  const { theme } = useTheme();
  const t = useTranslations('settings.workContract');
  const membersWithContract = members.filter((m) => m.has_work_contract);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold ${theme.subtext}`}>{t('title')}</h2>
      {membersWithContract.length === 0 ? (
        <p className={`text-sm ${theme.subtext}`}>{t('empty')}</p>
      ) : (
        <div className={`divide-y divide-white/10 rounded-lg ${theme.card}`}>
          {membersWithContract.map((member) => (
            <ServiceAgreementCard
              key={member.id}
              member={member}
              onEdit={() => setEditingMemberId(member.id)}
            />
          ))}
        </div>
      )}
      {editingMemberId && (
        <ServiceAgreementEditModal
          memberId={editingMemberId}
          onClose={() => setEditingMemberId(null)}
        />
      )}
    </section>
  );
}

function ServiceAgreementCard({ member, onEdit }: { member: Member; onEdit: () => void }) {
  const { theme } = useTheme();
  const t = useTranslations('settings.workContract');
  const tAction = useTranslations('action');
  const { data: contract } = useGetApiV1MembersMemberIdServiceAgreement(member.id, {
    query: { enabled: member.has_work_contract },
  });

  if (!contract) return null;

  const feeUnit = contract.overhead_allowance_unit
    ? t(`feeUnit.${contract.overhead_allowance_unit}`)
    : '';

  return (
    <div className="flex items-center justify-between p-4">
      <div>
        <p className={theme.text}>{contract.member_name}</p>
        <p className={`text-xs ${theme.subtext}`}>
          {t('hourlyWageShort', { wage: contract.base_unit_rate.toLocaleString() })}{' '}
          {t('transportationFeeShort', { fee: contract.fixed_overhead_allowance.toLocaleString(), unit: feeUnit })}
        </p>
        <p className={`text-xs ${theme.subtext}`}>
          {t('closingDayShort', { day: contract.closing_day })}{' '}
          {t('settlementShort', {
            offset: t(`offsetMonth.${OFFSET_KEYS[contract.settlement_offset_months]}`),
            day: contract.settlement_day,
          })}
        </p>
      </div>
      <button onClick={onEdit} className={`text-sm ${theme.accent}`}>
        {tAction('edit')}
      </button>
    </div>
  );
}

function ServiceAgreementEditModal({ memberId, onClose }: { memberId: string; onClose: () => void }) {
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  const t = useTranslations('settings.workContract');
  const tAction = useTranslations('action');
  const { data: existing } = useGetApiV1MembersMemberIdServiceAgreement(memberId);

  const isNew = !existing;

  const { register, handleSubmit, formState: { errors } } = useForm<ServiceAgreementFormValues>({
    resolver: zodResolver(workContractFormSchema),
    values: existing
      ? {
        base_unit_rate: existing.base_unit_rate,
        fixed_overhead_allowance: existing.fixed_overhead_allowance,
        overhead_allowance_unit: existing.overhead_allowance_unit,
        closing_day: existing.closing_day,
        settlement_day: existing.settlement_day,
        settlement_offset_months: existing.settlement_offset_months,
      }
      : undefined,
  });

  const createMutation = usePostApiV1MembersMemberIdServiceAgreement({
    mutation: {
      onSuccess: () => {
        toast.success(t('toast.created'));
        queryClient.invalidateQueries({ queryKey: getGetApiV1MembersQueryKey() });
        onClose();
      },
      onError: () => toast.error(t('toast.createFailed')),
    },
  });

  const updateMutation = usePatchApiV1MembersMemberIdServiceAgreement({
    mutation: {
      onSuccess: () => {
        toast.success(t('toast.updated'));
        queryClient.invalidateQueries({ queryKey: getGetApiV1MembersQueryKey() });
        onClose();
      },
      onError: () => toast.error(t('toast.updateFailed')),
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = (values: ServiceAgreementFormValues) => {
    if (isNew) {
      createMutation.mutate({ memberId, data: values });
    } else {
      updateMutation.mutate({ memberId, data: values });
    }
  };

  return (
    <ModalShell
      isOpen
      onClose={onClose}
      title={isNew ? t('modalTitleCreate') : t('modalTitleEdit')}
      closeLabel={tAction('close')}
      size="sm"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="wc-base-unit-rate" className={`block text-sm ${theme.subtext}`}>{t('hourlyWageLabel')}</label>
          <input
            id="wc-base-unit-rate"
            {...register('base_unit_rate', { valueAsNumber: true })}
            type="number"
            aria-invalid={!!errors.base_unit_rate}
            aria-describedby={errors.base_unit_rate ? 'wc-base-unit-rate-error' : undefined}
            className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
          />
          {errors.base_unit_rate && <p id="wc-base-unit-rate-error" role="alert" className="mt-1 text-sm text-red-400">{errors.base_unit_rate.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="wc-fixed-overhead-allowance" className={`block text-sm ${theme.subtext}`}>{t('transportationFeeLabel')}</label>
            <input
              id="wc-fixed-overhead-allowance"
              {...register('fixed_overhead_allowance', { valueAsNumber: true })}
              type="number"
              className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
            />
          </div>
          <div>
            <label htmlFor="wc-overhead-allowance-unit" className={`block text-sm ${theme.subtext}`}>{t('transportationFeeUnitLabel')}</label>
            <select
              id="wc-overhead-allowance-unit"
              {...register('overhead_allowance_unit')}
              className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
            >
              {FEE_UNITS.map((unit) => (
                <option key={unit} value={unit}>{t(`feeUnit.${unit}`)}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label htmlFor="wc-closing-day" className={`block text-sm ${theme.subtext}`}>{t('closingDayLabel')}</label>
            <input
              id="wc-closing-day"
              {...register('closing_day', { valueAsNumber: true })}
              type="number"
              min={1}
              max={31}
              aria-invalid={!!errors.closing_day}
              aria-describedby={errors.closing_day ? 'wc-closing-day-error' : undefined}
              className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
            />
            {errors.closing_day && <p id="wc-closing-day-error" role="alert" className="mt-1 text-sm text-red-400">{errors.closing_day.message}</p>}
          </div>
          <div>
            <label htmlFor="wc-settlement-day" className={`block text-sm ${theme.subtext}`}>{t('settlementDayLabel')}</label>
            <input
              id="wc-settlement-day"
              {...register('settlement_day', { valueAsNumber: true })}
              type="number"
              min={1}
              max={31}
              aria-invalid={!!errors.settlement_day}
              aria-describedby={errors.settlement_day ? 'wc-settlement-day-error' : undefined}
              className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
            />
            {errors.settlement_day && <p id="wc-settlement-day-error" role="alert" className="mt-1 text-sm text-red-400">{errors.settlement_day.message}</p>}
          </div>
          <div>
            <label htmlFor="wc-settlement-offset" className={`block text-sm ${theme.subtext}`}>{t('settlementMonthLabel')}</label>
            <select
              id="wc-settlement-offset"
              {...register('settlement_offset_months', { valueAsNumber: true })}
              className={`w-full rounded border bg-transparent px-3 py-2 ${theme.text}`}
            >
              <option value={0}>{t('offsetMonth.current')}</option>
              <option value={1}>{t('offsetMonth.next')}</option>
              <option value={2}>{t('offsetMonth.twoMonthsLater')}</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={`px-4 py-2 text-sm ${theme.subtext}`}>
            {tAction('cancel')}
          </button>
          <button type="submit" disabled={isPending} className={`px-4 py-2 text-sm ${theme.accent}`}>
            {isPending ? tAction('saving') : tAction('save')}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
