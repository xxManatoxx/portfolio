import { MethodType, type PaymentMethod } from '@portfolio/api-contract';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useResourceEntryFormSync } from '../../hooks/useResourceEntryFormSync';

// --- Baseline ---

const baseCreditCard: PaymentMethod = {
  id: 'pm-cc',
  method_type: MethodType.institutional_billing,
  name: 'テストカード',
  institutional_billing: {
    closing_day: 15,
    settlement_offset_months: 1,
    settlement_day: 10,
  },
  digital_asset_balance: null,
  archived_at: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
} satisfies PaymentMethod;

const baseCash: PaymentMethod = {
  id: 'pm-cash',
  method_type: MethodType.cash,
  name: '現金',
  institutional_billing: null,
  digital_asset_balance: null,
  archived_at: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
} satisfies PaymentMethod;

const baseDigitalAsset: PaymentMethod = {
  id: 'pm-digital-asset',
  method_type: MethodType.digital_asset,
  name: 'デジタルアセット',
  institutional_billing: null,
  digital_asset_balance: 10000,
  archived_at: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
} satisfies PaymentMethod;

const paymentMethods = [baseCreditCard, baseCash, baseDigitalAsset];

function createMocks(overrides: Record<string, unknown> = {}) {
  const formValues: Record<string, unknown> = {
    entry_date: '2026-04-01',
    payment_method_id: 'pm-cash',
    is_installment: false,
    installments: [],
    ...overrides,
  };

  const setValue = vi.fn();
  const getValues = vi.fn(((key: string) => formValues[key]) as any);

  return { setValue, getValues, formValues };
}

describe('useResourceEntryFormSync', () => {
  describe('onResourceEntryDateChange', () => {
    describe('Institutional Billing選択時', () => {
      it('Settlement Date・Due Dateに基づいて effective_date と start_month を再計算する', () => {
        const { setValue, getValues } = createMocks({
          payment_method_id: 'pm-cc',
        });

        const { result } = renderHook(() =>
          useResourceEntryFormSync(setValue as Parameters<typeof useResourceEntryFormSync>[0], getValues as Parameters<typeof useResourceEntryFormSync>[1], paymentMethods),
        );

        result.current.onResourceEntryDateChange('2026-04-01');

        expect(setValue).toHaveBeenCalledWith('effective_date', '2026-05-10', { shouldDirty: true });
        expect(setValue).toHaveBeenCalledWith('start_month', '2026-05', { shouldDirty: true });
      });
    });

    describe('Institutional Billing以外のPayment Method選択時', () => {
      it('現金: effective_date をTransaction Dateと同じ値に設定する', () => {
        const { setValue, getValues } = createMocks({
          payment_method_id: 'pm-cash',
        });

        const { result } = renderHook(() =>
          useResourceEntryFormSync(setValue as Parameters<typeof useResourceEntryFormSync>[0], getValues as Parameters<typeof useResourceEntryFormSync>[1], paymentMethods),
        );

        result.current.onResourceEntryDateChange('2026-04-15');

        expect(setValue).toHaveBeenCalledWith('effective_date', '2026-04-15', { shouldDirty: true });
      });

      it('デジタルアセット: effective_date をTransaction Dateと同じ値に設定する', () => {
        const { setValue, getValues } = createMocks({
          payment_method_id: 'pm-digital-asset',
        });

        const { result } = renderHook(() =>
          useResourceEntryFormSync(setValue as Parameters<typeof useResourceEntryFormSync>[0], getValues as Parameters<typeof useResourceEntryFormSync>[1], paymentMethods),
        );

        result.current.onResourceEntryDateChange('2026-04-20');

        expect(setValue).toHaveBeenCalledWith('effective_date', '2026-04-20', { shouldDirty: true });
      });
    });

    describe('Payment Methodが未選択の場合', () => {
      it('effective_date をTransaction Dateと同じ値に設定する', () => {
        const { setValue, getValues } = createMocks({
          payment_method_id: undefined,
        });

        const { result } = renderHook(() =>
          useResourceEntryFormSync(setValue as Parameters<typeof useResourceEntryFormSync>[0], getValues as Parameters<typeof useResourceEntryFormSync>[1], paymentMethods),
        );

        result.current.onResourceEntryDateChange('2026-04-10');

        expect(setValue).toHaveBeenCalledWith('effective_date', '2026-04-10', { shouldDirty: true });
      });
    });
  });
});
