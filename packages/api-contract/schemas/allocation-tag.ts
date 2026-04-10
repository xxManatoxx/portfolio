import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const AllocationTagSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-a1b2-7c3d-8e4f-5a6b7c8d9e0f" }),
    name: z.string().openapi({ example: "Organization Group" }),
    sort_order: z.number().int().openapi({ example: 0 }),
    archived_at: z.string().datetime().nullable().openapi({
      description: "論理削除日時。NULLならアクティブ",
      example: null,
    }),
    created_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("AllocationTag");

export const AllocationTagListResponseSchema = z
  .object({
    allocation_tags: z.array(AllocationTagSchema),
  })
  .openapi("AllocationTagListResponse");

export const CreateAllocationTagRequestSchema = z
  .object({
    name: z.string().min(1).max(30).openapi({ example: "Organization Group" }),
    sort_order: z.number().int().optional().openapi({ example: 0 }),
  })
  .openapi("CreateAllocationTagRequest");

export const UpdateAllocationTagRequestSchema = z
  .object({
    name: z.string().min(1).max(30).optional().openapi({ example: "Organization Group" }),
    sort_order: z.number().int().optional().openapi({ example: 0 }),
  })
  .openapi("UpdateAllocationTagRequest");
