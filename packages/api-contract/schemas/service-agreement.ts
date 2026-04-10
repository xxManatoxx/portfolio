import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const OperationalOverheadUnitSchema = z
  .enum(["daily", "monthly"])
  .openapi("OperationalOverheadUnit");

export const ServiceAgreementSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5f-e5f6-7dce-c8b5-3a4b5c6d7e8f" }),
    member_id: z.uuid().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
    member_name: z.string().openapi({ example: "山田太郎" }),
    base_unit_rate: z.number().int().openapi({ example: 1028 }),
    fixed_overhead_allowance: z.number().int().openapi({ example: 500 }),
    overhead_allowance_unit: OperationalOverheadUnitSchema.openapi({ example: "daily" }),
    closing_day: z.number().int().min(1).max(31).openapi({ example: 15 }),
    settlement_day: z.number().int().min(1).max(31).openapi({ example: 25 }),
    settlement_offset_months: z.number().int().min(0).max(2).openapi({ example: 1 }),
    created_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("ServiceAgreement");

export const CreateServiceAgreementRequestSchema = z
  .object({
    base_unit_rate: z.number().int().min(1).openapi({ example: 1028 }),
    fixed_overhead_allowance: z.number().int().min(0).optional().openapi({ example: 500 }),
    overhead_allowance_unit: OperationalOverheadUnitSchema.optional().openapi({ example: "daily" }),
    closing_day: z.number().int().min(1).max(31).openapi({ example: 15 }),
    settlement_day: z.number().int().min(1).max(31).openapi({ example: 25 }),
    settlement_offset_months: z.number().int().min(0).max(2).openapi({ example: 1 }),
  })
  .openapi("CreateServiceAgreementRequest");

export const UpdateServiceAgreementRequestSchema = z
  .object({
    base_unit_rate: z.number().int().min(1).optional().openapi({ example: 1028 }),
    fixed_overhead_allowance: z.number().int().min(0).optional().openapi({ example: 500 }),
    overhead_allowance_unit: OperationalOverheadUnitSchema.optional(),
    closing_day: z.number().int().min(1).max(31).optional().openapi({ example: 15 }),
    settlement_day: z.number().int().min(1).max(31).optional().openapi({ example: 25 }),
    settlement_offset_months: z.number().int().min(0).max(2).optional().openapi({ example: 1 }),
  })
  .openapi("UpdateServiceAgreementRequest");
