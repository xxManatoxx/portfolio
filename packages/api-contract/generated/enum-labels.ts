// Auto-generated from enum-labels.ts + openapi.json — DO NOT EDIT
// Regenerate: make api-gen

import type * as Types from "./types";

export const THEME_LABELS: Record<Types.Theme, string> = {
  "starfield": "Starfield",
  "aurora": "Aurora",
  "sakura": "Bloom",
  "ocean": "Ocean",
  "forest": "Forest",
  "sunset": "Sunset",
  "lavender": "Lavender",
  "monochrome": "Monochrome",
  "citrus": "Citrus",
  "mint": "Mint",
  "ember": "Ember",
  "arctic": "Arctic",
} as const;

export const MEMBER_ROLE_LABELS: Record<Types.MemberRole, string> = {
  "admin": "管理者",
  "editor": "編集者",
  "viewer": "閲覧者",
} as const;

export const OPERATIONAL_OVERHEAD_UNIT_LABELS: Record<Types.OperationalOverheadUnit, string> = {
  "daily": "日額",
  "monthly": "月額",
} as const;

export const ITEM_TYPE_LABELS: Record<Types.ItemType, string> = {
  "supply": "供給",
  "allocation": "配分",
} as const;

export const METHOD_TYPE_LABELS: Record<Types.MethodType, string> = {
  "institutional_billing": "法人決済",
  "digital_asset": "デジタルアセット",
  "petty_cash": "petty_cash",
  "direct_disbursement": "銀行振込",
  "distributed_settlement": "長期債務",
  "other": "その他",
} as const;

export const DIGITAL_ASSET_TRANSACTION_TYPE_LABELS: Record<Types.DigitalAssetTransactionType, string> = {
  "provision": "供給",
  "utilization": "利用",
} as const;

export const ITEM_STATUS_LABELS: Record<Types.ItemStatus, string> = {
  "planned": "計画",
  "committed": "確定",
} as const;

export const ITEM_SORT_LABELS: Record<Types.ItemSort, string> = {
  "effective_date_desc": "計上日 新しい順",
  "effective_date_asc": "計上日 古い順",
  "value_desc": "金額 高い順",
  "value_asc": "金額 低い順",
} as const;

export const SHIFT_STATUS_LABELS: Record<Types.ShiftStatus, string> = {
  "authorized": "承認済み",
  "voided": "無効",
} as const;

export const ACTIVITY_LOG_ACTION_LABELS: Record<Types.ActivityLogAction, string> = {
  "create": "作成",
  "update": "更新",
  "delete": "削除",
  "cancel": "キャンセル",
} as const;
