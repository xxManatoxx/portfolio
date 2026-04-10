import {
  getGetApiV1AllocationTagsMockHandler,
  getGetApiV1CategoriesMockHandler,
  getGetApiV1MembersMockHandler,
  getGetApiV1PaymentMethodsMockHandler,
  getGetApiV1ResourceGroupsIdMockHandler,
} from '@portfolio/api-contract';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { http, HttpResponse } from 'msw';

import { ResourceEntryModal } from './ResourceEntryModal';

// --- モックデータ ---

const INSTITUTIONAL_BILLING_PM = {
  id: 'pm-inst-billing-01',
  method_type: 'institutional_billing' as const,
  name: '楽天カード',
  institutional_billing: {
    closing_day: 27,
    settlement_offset_months: 1,
    settlement_day: 27,
  },
  digital_asset_balance: null,
  archived_at: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const MOCK_CATEGORY = {
  id: 'cat-food-01',
  name: 'Consumable Resource Cost',
  item_type: 'allocation' as const,
  icon: '🍽',
  sort_order: 1,
  archived_at: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const MOCK_MEMBER = {
  id: 'member-01',
  name: '山田太郎',
  role: 'admin' as const,
  user_id: 'user-01',
  has_user: true,
  has_work_contract: false,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const MOCK_STICKER = {
  id: 'label-01',
  name: 'Organization Group',
  color: '#FDE68A',
  sort_order: 1,
  archived_at: null,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const MOCK_ENTRY_GROUP = {
  id: 'eg-01',
  name: '食料品',
  created_at: '2026-04-01T10:00:00Z',
  updated_at: '2026-04-01T10:00:00Z',
  items: [
    {
      id: 'item-01',
      item_type: 'allocation' as const,
      name: '食料品',
      value: 3000,
      entry_date: '2026-04-01',
      effective_date: '2026-04-01',
      status: 'planned' as const,
      estimated_value: null,
      memo: 'テスト用メモ',
      cancelled_at: null,
      item_group_id: 'eg-01',
      category: { id: 'cat-food-01', name: 'Consumable Resource Cost', icon: '🍽' },
      payment_method: null,
      allocation_tag: null,
      member: null,
      created_at: '2026-04-01T10:00:00Z',
      updated_at: '2026-04-01T10:00:00Z',
    },
  ],
};

// --- 共通 MSW ハンドラ ---

/** マスタ API の正常系ハンドラ（支払い方法なし） */
const baseMasterHandlers = [
  getGetApiV1CategoriesMockHandler({ categories: [MOCK_CATEGORY] }),
  getGetApiV1PaymentMethodsMockHandler({ payment_methods: [] }),
  getGetApiV1MembersMockHandler({ members: [MOCK_MEMBER] }),
  getGetApiV1AllocationTagsMockHandler({ allocation_tags: [MOCK_STICKER] }),
];

/** マスタ API の正常系ハンドラ（Institutional Billingあり） */
const masterHandlersWithInstitutionalBilling = [
  getGetApiV1CategoriesMockHandler({ categories: [MOCK_CATEGORY] }),
  getGetApiV1PaymentMethodsMockHandler({ payment_methods: [INSTITUTIONAL_BILLING_PM] }),
  getGetApiV1MembersMockHandler({ members: [MOCK_MEMBER] }),
  getGetApiV1AllocationTagsMockHandler({ allocation_tags: [MOCK_STICKER] }),
];

/** ResourceGroup 詳細 API の正常系ハンドラ */
const itemGroupDetailHandler = getGetApiV1ResourceGroupsIdMockHandler(MOCK_ENTRY_GROUP);

// --- Meta ---

const meta = {
  title: 'features/resource-entries/ResourceEntryModal',
  component: ResourceEntryModal,
  args: {
    mode: 'create',
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
      },
    },
  },
} satisfies Meta<typeof ResourceEntryModal>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default -- 単件登録（支払い方法なし）
 */
export const Default: Story = {
  parameters: {
    msw: {
      handlers: baseMasterHandlers,
    },
  },
};

/**
 * WithInstitutionalBilling -- Institutional Billingを選択するとInstallment Allocation回数フィールドが表示される
 */
export const WithInstitutionalBilling: Story = {
  parameters: {
    msw: {
      handlers: masterHandlersWithInstitutionalBilling,
    },
  },
};

/**
 * Installment3 -- 日付を固定してInstitutional BillingのInstallment Allocation動作を確認しやすくする
 */
export const Installment3: Story = {
  args: {
    defaultDate: '2026-04-01',
  },
  parameters: {
    msw: {
      handlers: masterHandlersWithInstitutionalBilling,
    },
  },
};

/**
 * ViewMode -- 閲覧モード（全フィールド disabled + 編集・削除ボタン）
 */
export const ViewMode: Story = {
  args: {
    mode: 'view',
    itemGroupId: 'eg-01',
  },
  parameters: {
    msw: {
      handlers: [...baseMasterHandlers, itemGroupDetailHandler],
    },
  },
};

/**
 * EditMode -- 編集モード（フィールドアクティブ + 保存ボタン）
 */
export const EditMode: Story = {
  args: {
    mode: 'edit',
    itemGroupId: 'eg-01',
  },
  parameters: {
    msw: {
      handlers: [...baseMasterHandlers, itemGroupDetailHandler],
    },
  },
};

/**
 * ApiError -- マスタ API がエラーを返すケース
 *
 * カテゴリ・支払い方法・メンバー・Tagの取得が 500 で失敗する状態。
 * コンポーネントのエラー耐性（データが取得できない場合の表示）を確認する。
 */
export const ApiError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/v1/categories', () => {
          return HttpResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 },
          );
        }),
        http.get('*/api/v1/payment_methods', () => {
          return HttpResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 },
          );
        }),
        http.get('*/api/v1/members', () => {
          return HttpResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 },
          );
        }),
        http.get('*/api/v1/allocation_tags', () => {
          return HttpResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 },
          );
        }),
      ],
    },
  },
};
