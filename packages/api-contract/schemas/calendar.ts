import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const DailyTotalSchema = z
  .object({
    date: z.string().date().openapi({ example: "2026-04-01" }),
    total_value: z.number().int().openapi({
      description: "当該日のリソース収支合計（差引）。計上日基準",
      example: -5000,
    }),
    supply_total: z.number().int().openapi({
      description: "供給合計（正の値）。計上日基準",
      example: 0,
    }),
    allocation_total: z.number().int().openapi({
      description: "配分合計（正の値）。計上日基準",
      example: 5000,
    }),
    item_count: z.number().int().openapi({
      description: "Entry件数",
      example: 1,
    }),
  })
  .openapi("DailyTotal");

export const CalendarDailyTotalsResponseSchema = z
  .object({
    month: z.string().regex(/^\d{4}-\d{2}$/).openapi({ example: "2026-04" }),
    monthly_supply_total: z.number().int().openapi({
      description: "当月供給合計（正の値）。計上日基準",
      example: 350000,
    }),
    monthly_allocation_total: z.number().int().openapi({
      description: "当月配分合計（正の値）。計上日基準",
      example: 155000,
    }),
    daily_totals: z.array(DailyTotalSchema),
  })
  .openapi("CalendarDailyTotalsResponse");
