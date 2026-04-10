import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const CategoryAllocationSchema = z
  .object({
    category_id: z.uuid().nullable().openapi({ example: "01961f5e-c2b3-7d4c-a03d-5e6f7a8b9c0d" }),
    category_name: z.string().openapi({ example: "Operational Infrastructure" }),
    total_value: z.number().int().openapi({
      description: "カテゴリ別リソース配分合計（正の値）。実行日基準",
      example: 45000,
    }),
  })
  .openapi("CategoryAllocation");

export const DashboardSummaryResponseSchema = z
  .object({
    current_month_balance_outlook: z.number().int().openapi({
      description:
        "当月ステータス予測（ストック）。現在の実効リソース + 当月末までの計画（キャンセル除外）。実行日基準",
      example: 1250000,
    }),
    balance_outlook_through_next_month: z.number().int().openapi({
      description:
        "来月ステータス予測（ストック）。当月ステータス予測 + 来月分の計画（キャンセル除外）。実行日基準",
      example: 1395000,
    }),
    current_month_outlook: z.number().int().openapi({
      description: "今月の収支予測（月次フロー）。当月単体の供給・配分差引額。実行日基準",
      example: 182000,
    }),
    next_month_outlook: z.number().int().openapi({
      description: "来月の収支予測（月次フロー）。来月単体の供給・配分差引額。実行日基準",
      example: 145000,
    }),
    yearly_outlook: z.number().int().openapi({
      description: "年間のステータス予測。年度末時点の全Entry合計（キャンセル除外）。実行日基準",
      example: 520000,
    }),
    pending_check_count: z.number().int().openapi({
      description: "確認待ち件数。status=planned かつ 実行日が過去のEntry件数",
      example: 3,
    }),
    current_month_supply: z.number().int().openapi({
      description: "当月供給合計（正の値）。entry_type=supply の value 合計。実行日基準",
      example: 350000,
    }),
    current_month_allocation: z.number().int().openapi({
      description: "当月配分合計（正の値）。entry_type=allocation の value 合計。実行日基準",
      example: 168000,
    }),
    current_month_balance: z.number().int().openapi({
      description: "当月差引。供給合計 - 配分合計。実行日基準",
      example: 182000,
    }),
    category_allocations: z.array(CategoryAllocationSchema).openapi({
      description: "当月のカテゴリ別配分一覧。実行日基準",
    }),
  })
  .openapi("DashboardSummaryResponse");
