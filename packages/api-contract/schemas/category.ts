import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const ItemTypeSchema = z
  .enum(["supply", "allocation"])
  .openapi("ItemType");

export const CategorySchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-c2b3-7d4c-a03d-5e6f7a8b9c0d" }),
    item_type: ItemTypeSchema,
    name: z.string().openapi({ example: "Operational Infrastructure" }),
    sort_order: z.number().int().openapi({ example: 0 }),
    archived_at: z.string().datetime().nullable().openapi({
      description: "論理削除日時。NULLならアクティブ",
      example: null,
    }),
    created_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("Category");

export const CategoryListResponseSchema = z
  .object({
    categories: z.array(CategorySchema),
  })
  .openapi("CategoryListResponse");

export const CreateCategoryRequestSchema = z
  .object({
    item_type: ItemTypeSchema,
    name: z.string().min(1).max(30).openapi({ example: "Operational Infrastructure" }),
    sort_order: z.number().int().optional().openapi({ example: 0 }),
  })
  .openapi("CreateCategoryRequest");

export const UpdateCategoryRequestSchema = z
  .object({
    name: z.string().min(1).max(30).optional().openapi({ example: "Operational Infrastructure" }),
    sort_order: z.number().int().optional().openapi({ example: 0 }),
  })
  .openapi("UpdateCategoryRequest");
