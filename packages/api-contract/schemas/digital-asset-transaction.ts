import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { PaginationMetaSchema } from "./project";

extendZodWithOpenApi(z);

export const DigitalAssetTransactionTypeSchema = z
  .enum(["provision", "utilization"])
  .openapi("DigitalAssetTransactionType");

export const DigitalAssetTransactionSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-e4d5-7d6e-c25f-7a8b9c0d1e2f" }),
    recorded_on: z.string().date().openapi({ example: "2026-04-15" }),
    description: z.string().openapi({ example: "Asset Provision" }),
    transaction_type: DigitalAssetTransactionTypeSchema.openapi({
      description: "取引種別。provision=供給、utilization=利用",
    }),
    value: z.number().int().openapi({
      description: "Value（正の値）。種別は transaction_type で区別する",
      example: 5000,
    }),
    entry_id: z.uuid().nullable().openapi({
      description: "利用時に紐付くEntry（Allocation）のID。供給時はnull",
      example: null,
    }),
    created_at: z.string().datetime().openapi({ example: "2026-04-15T10:00:00Z" }),
  })
  .openapi("DigitalAssetTransaction");

export const DigitalAssetTransactionListResponseSchema = z
  .object({
    payment_method_name: z.string().openapi({ example: "Internal Credit" }),
    balance: z.number().int().openapi({
      description: "現在高（provision 合計 - utilization 合計）",
      example: 3200,
    }),
    monthly_provision_total: z.number().int().openapi({
      description: "対象月の供給合計（正の値）",
      example: 8000,
    }),
    monthly_utilization_total: z.number().int().openapi({
      description: "対象月の利用合計（正の値）",
      example: 4300,
    }),
    transactions: z.array(DigitalAssetTransactionSchema),
    meta: PaginationMetaSchema,
  })
  .openapi("DigitalAssetTransactionListResponse");
