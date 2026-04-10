import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const MethodTypeSchema = z
  .enum(["institutional_billing", "digital_asset", "petty_cash", "direct_disbursement", "distributed_settlement", "other"])
  .openapi("MethodType");

export const InstitutionalBillingSettingsSchema = z
  .object({
    closing_day: z.number().int().min(1).max(31).openapi({ example: 15 }),
    settlement_offset_months: z.number().int().min(0).max(2).openapi({ example: 1 }),
    settlement_day: z.number().int().min(1).max(31).openapi({ example: 10 }),
  })
  .openapi("InstitutionalBillingSettings");

export const PaymentMethodSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-d3c4-7d5d-b14e-6f7a8b9c0d1e" }),
    method_type: MethodTypeSchema,
    name: z.string().openapi({ example: "Institutional Billing" }),
    institutional_billing: InstitutionalBillingSettingsSchema.nullable().openapi({
      description: "法人決済固有設定。method_type が institutional_billing の場合のみ存在",
    }),
    digital_asset_balance: z.number().int().nullable().openapi({
      description: "デジタルアセットCurrent Status Balance。method_type が digital_asset の場合のみ存在",
      example: 3200,
    }),
    archived_at: z.string().datetime().nullable().openapi({ example: null }),
    created_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("PaymentMethod");

export const PaymentMethodListResponseSchema = z
  .object({
    payment_methods: z.array(PaymentMethodSchema),
  })
  .openapi("PaymentMethodListResponse");

export const CreatePaymentMethodRequestSchema = z
  .object({
    method_type: MethodTypeSchema,
    name: z.string().min(1).max(50).openapi({ example: "Institutional Billing" }),
    institutional_billing: InstitutionalBillingSettingsSchema.optional().openapi({
      description: "method_type が institutional_billing の場合に必須",
    }),
  })
  .openapi("CreatePaymentMethodRequest");

export const UpdatePaymentMethodRequestSchema = z
  .object({
    name: z.string().min(1).max(50).optional().openapi({ example: "Institutional Billing" }),
    institutional_billing: InstitutionalBillingSettingsSchema.optional().openapi({
      description: "method_type が institutional_billing の場合のみ更新可能",
    }),
  })
  .openapi("UpdatePaymentMethodRequest");
