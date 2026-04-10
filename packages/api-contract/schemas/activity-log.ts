import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { PaginationMetaSchema } from "./project";

extendZodWithOpenApi(z);

export const ActivityLogActionSchema = z
  .enum(["create", "update", "delete", "cancel"])
  .openapi("ActivityLogAction");

export const ActivityLogSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f60-a1b2-7ddf-d9c6-4b5c6d7e8f9a" }),
    member: z
      .object({
        id: z.uuid().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
        name: z.string().openapi({ example: "山田太郎" }),
      })
      .nullable()
      .openapi("ActivityLogMemberRef"),
    action: ActivityLogActionSchema,
    target_type: z.string().openapi({
      description: "対象データ種別（item / shift / category / payment_method 等）",
      example: "item",
    }),
    target_id: z.uuid().openapi({ example: "01961f5e-f5e6-7d7f-d360-8b9c0d1e2f3a" }),
    summary: z.string().openapi({
      description: "変更内容のサマリー",
      example: "食料品 ¥5,000 を作成",
    }),
    created_at: z.string().datetime().openapi({ example: "2026-04-15T14:32:00Z" }),
  })
  .openapi("ActivityLog");

export const ActivityLogListResponseSchema = z
  .object({
    activity_logs: z.array(ActivityLogSchema),
    meta: PaginationMetaSchema,
  })
  .openapi("ActivityLogListResponse");
