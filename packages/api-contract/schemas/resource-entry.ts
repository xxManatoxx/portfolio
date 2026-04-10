import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { PaginationMetaSchema } from "./project";

extendZodWithOpenApi(z);

export const ItemStatusSchema = z
  .enum(["planned", "committed"])
  .openapi("ItemStatus");

export const ItemSortSchema = z
  .enum([
    "effective_date_desc",
    "effective_date_asc",
    "value_desc",
    "value_asc",
  ])
  .openapi("ItemSort");

export const ItemTypeSchema = z
  .enum(["supply", "allocation"])
  .openapi("ItemType");

// --- 一覧表示用 ---

export const ItemSummarySchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-f5e6-7d7f-d360-8b9c0d1e2f3a" }),
    name: z.string().openapi({ example: "Operational Infrastructure" }),
    item_type: ItemTypeSchema,
    value: z.number().int().openapi({
      description: "Value（正の値）。種別は item_type で区別",
      example: 5000,
    }),
    entry_date: z.string().date().openapi({
      description: "Transaction Date（発生主義的な参照用日付）",
      example: "2026-03-28",
    }),
    effective_date: z.string().date().openapi({
      description: "Posting Date（Status Projection・月次集計の基準日）",
      example: "2026-04-01",
    }),
    status: ItemStatusSchema,
    allocation_tag: z
      .object({
        id: z.uuid().openapi({ example: "01961f5e-a1b2-7c3d-8e4f-5a6b7c8d9e0f" }),
        name: z.string().openapi({ example: "Organization Group" }),
      })
      .nullable()
      .openapi("ItemAllocationTagRef"),
    cancelled_at: z.string().datetime().nullable().openapi({ example: null }),
    category: z
      .object({
        id: z.uuid().openapi({ example: "01961f5e-c2b3-7d4c-a03d-5e6f7a8b9c0d" }),
        name: z.string().openapi({ example: "Resource Consumption" }),
        icon: z.string().nullable().openapi({ example: "📦" }),
      })
      .nullable()
      .openapi("ItemCategoryRef"),
    payment_method: z
      .object({
        id: z.uuid().openapi({ example: "01961f5e-d3c4-7d5d-b14e-6f7a8b9c0d1e" }),
        name: z.string().openapi({ example: "Institutional Billing" }),
        method_type: z.string().openapi({ example: "institutional_billing" }),
      })
      .nullable()
      .openapi("ItemPaymentMethodRef"),
    member: z
      .object({
        id: z.uuid().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
        name: z.string().openapi({ example: "山田太郎" }),
      })
      .nullable()
      .openapi("ItemMemberRef"),
    item_group_id: z.uuid().nullable().openapi({
      description: "Resource Group ID。単発Entryでも常にグループを持つ",
      example: null,
    }),
  })
  .openapi("ItemSummary");

export const ItemListResponseSchema = z
  .object({
    items: z.array(ItemSummarySchema),
    meta: PaginationMetaSchema,
  })
  .openapi("ItemListResponse");

// --- Resource Group レスポンス ---

export const ItemInGroupSchema = ItemSummarySchema.extend({
  estimated_value: z.number().int().nullable().openapi({
    description: "見積もり時Value。確定時に元の予定額を保持。予実比較に使用",
    example: null,
  }),
  memo: z.string().nullable().openapi({ example: "Infrastructure cost allocation" }),
  created_at: z.string().datetime().openapi({ example: "2026-04-01T10:00:00Z" }),
  updated_at: z.string().datetime().openapi({ example: "2026-04-01T10:00:00Z" }),
}).openapi("ItemInGroup");

export const ItemGroupResponseSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5f-a1b2-7d8a-e471-9c0d1e2f3a4b" }),
    name: z.string().openapi({ example: "Operational Infrastructure" }),
    created_at: z.string().datetime().openapi({ example: "2026-04-01T10:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-04-01T10:00:00Z" }),
    items: z.array(ItemInGroupSchema).openapi({
      description: "グループに属するEntry一覧",
    }),
  })
  .openapi("ItemGroupResponse");

// --- 作成・更新リクエスト ---

export const CreateItemItemSchema = z
  .object({
    item_type: ItemTypeSchema.openapi({
      description: "種別。supply=供給、allocation=配分",
      example: "allocation",
    }),
    value: z.number().int().min(1).openapi({
      description: "Value（正の整数）。種別は item_type で行う",
      example: 5000,
    }),
    category_id: z.uuid().nullable().optional().openapi({ example: "01961f5e-c2b3-7d4c-a03d-5e6f7a8b9c0d" }),
    entry_date: z.string().date().openapi({
      description: "Transaction Date（発生主義的な参照用日付）",
      example: "2026-03-28",
    }),
    payment_method_id: z.uuid().optional().openapi({
      description: "決済/実行手段ID。Supplyの場合は省略可",
      example: "01961f5e-d3c4-7d5d-b14e-6f7a8b9c0d1e",
    }),
    status: ItemStatusSchema.openapi({ example: "planned" }),
    allocation_tag_id: z.uuid().optional().openapi({
      description: "Allocation Tag ID。Allocationのみ設定可。省略時はNULL",
      example: null,
    }),
    member_id: z.uuid().optional().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
    memo: z.string().max(500).optional().openapi({ example: "Infrastructure cost allocation" }),
  })
  .openapi("CreateItemItem");

export const CreateItemGroupRequestSchema = z
  .object({
    name: z.string().min(1).max(100).openapi({ example: "Operational Infrastructure" }),
    items: z.array(CreateItemItemSchema).min(1).openapi({
      description: "Entry一覧。単件登録はN=1、Installment AllocationはN>1",
    }),
  })
  .openapi("CreateItemGroupRequest");

export const UpdateItemGroupRequestSchema = z
  .object({
    name: z.string().min(1).max(100).openapi({ example: "Operational Infrastructure" }),
    items: z.array(CreateItemItemSchema).min(1).openapi({
      description: "Entry一覧。既存のEntryを全置換する",
    }),
  })
  .openapi("UpdateItemGroupRequest");

// --- 一括登録リクエスト ---

export const BulkCreateItemsRequestSchema = z
  .object({
    name: z.string().min(1).max(100).openapi({ example: "Recurring Service Charge" }),
    value: z.number().int().min(1).openapi({
      description: "1回あたりのValue（正の整数）",
      example: 10000,
    }),
    category_id: z.uuid().nullable().optional().openapi({ example: "01961f5e-c2b3-7d4c-a03d-5e6f7a8b9c0d" }),
    payment_method_id: z.uuid().openapi({
      description: "決済手段ID（必須。BE が自動的に計上日を算出）",
      example: "01961f5e-d3c4-7d5d-b14e-6f7a8b9c0d1e",
    }),
    allocation_tag_id: z.uuid().optional().openapi({ example: null }),
    member_id: z.uuid().optional().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
    start_month: z.string().regex(/^\d{4}-\d{2}$/).openapi({
      description: "開始月（yyyy-MM形式）",
      example: "2026-04",
    }),
    end_month: z.string().regex(/^\d{4}-\d{2}$/).openapi({
      description: "終了月（yyyy-MM形式）",
      example: "2027-03",
    }),
  })
  .openapi("BulkCreateItemsRequest");

export const BulkCreateItemsResponseSchema = z
  .object({
    item_group_id: z.uuid().openapi({ example: "01961f5f-a1b2-7d8a-e471-9c0d1e2f3a4b" }),
    created_count: z.number().int().openapi({ example: 12 }),
    items: z.array(
      z.object({
        id: z.uuid().openapi({ example: "01961f5f-c3d4-7dac-a693-1e2f3a4b5c6d" }),
        effective_date: z.string().date().openapi({
          description: "Posting Date",
          example: "2026-04-25",
        }),
        value: z.number().int().openapi({
          description: "Value（正の値）",
          example: 10000,
        }),
      })
    ),
  })
  .openapi("BulkCreateItemsResponse");
