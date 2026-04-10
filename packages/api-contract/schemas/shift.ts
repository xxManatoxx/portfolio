import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { PaginationMetaSchema } from "./project";

extendZodWithOpenApi(z);

export const ShiftStatusSchema = z
  .enum(["authorized", "voided"])
  .openapi("ShiftStatus");

export const CancellationReasonSchema = z
  .enum(["incident", "operational_adjustment", "resource_constraint", "other"])
  .openapi("CancellationReason");

export const ShiftSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5f-d4e5-7dbd-b7a4-2f3a4b5c6d7e" }),
    member: z
      .object({
        id: z.uuid().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
        name: z.string().openapi({ example: "山田太郎" }),
      })
      .openapi("ShiftMemberRef"),
    work_date: z.string().date().openapi({ example: "2026-04-02" }),
    start_time: z.string().openapi({
      description: "HH:mm形式",
      example: "09:00",
    }),
    end_time: z.string().openapi({
      description: "HH:mm形式",
      example: "17:00",
    }),
    break_minutes: z.number().int().openapi({ example: 60 }),
    estimated_inflow: z.number().int().openapi({
      description: "稼働時間に基づくリソース供給見込み額",
      example: 7200,
    }),
    status: ShiftStatusSchema,
    cancellation_reason: CancellationReasonSchema.nullable().openapi({ example: null }),
    cancellation_note: z.string().nullable().openapi({ example: null }),
    cancelled_at: z.string().datetime().nullable().openapi({ example: null }),
    item_id: z.uuid().openapi({
      description: "自動生成されたリソース供給 Entry の ID",
      example: "01961f5e-f5e6-7d7f-d360-8b9c0d1e2f3a",
    }),
    created_at: z.string().datetime().openapi({ example: "2026-04-01T10:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-04-01T10:00:00Z" }),
  })
  .openapi("Shift");

export const ShiftListResponseSchema = z
  .object({
    shifts: z.array(ShiftSchema),
    monthly_estimated_inflow: z.number().int().openapi({
      description: "対象月のリソース供給見込み合計",
      example: 142800,
    }),
    meta: PaginationMetaSchema,
  })
  .openapi("ShiftListResponse");

export const CreateShiftRequestSchema = z
  .object({
    member_id: z.uuid().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
    work_date: z.string().date().openapi({ example: "2026-04-02" }),
    start_time: z.string().regex(/^\d{2}:\d{2}$/).openapi({ example: "09:00" }),
    end_time: z.string().regex(/^\d{2}:\d{2}$/).openapi({ example: "17:00" }),
    break_minutes: z.number().int().min(0).openapi({ example: 60 }),
  })
  .openapi("CreateShiftRequest");

export const UpdateShiftRequestSchema = z
  .object({
    member_id: z.uuid().optional().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
    work_date: z.string().date().optional().openapi({ example: "2026-04-02" }),
    start_time: z.string().regex(/^\d{2}:\d{2}$/).optional().openapi({ example: "09:00" }),
    end_time: z.string().regex(/^\d{2}:\d{2}$/).optional().openapi({ example: "17:00" }),
    break_minutes: z.number().int().min(0).optional().openapi({ example: 60 }),
  })
  .openapi("UpdateShiftRequest");

export const CancelShiftRequestSchema = z
  .object({
    cancellation_reason: CancellationReasonSchema.openapi({ example: "incident" }),
    cancellation_note: z.string().max(500).optional().openapi({ example: "リソース制約のため" }),
  })
  .openapi("CancelShiftRequest");
