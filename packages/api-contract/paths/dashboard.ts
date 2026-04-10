import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { DashboardSummaryResponseSchema } from "../schemas/dashboard";
import { pickErrorResponses } from "./_error-responses";

export function registerDashboardPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/dashboard/summary - ステータスサマリー取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/dashboard/summary",
    summary: "ステータスサマリー取得",
    description: "当月・来月の予測ステータス、年間見通し、未処理 Entry 件数、当月の供給・配分サマリー、カテゴリ別配分量を一括取得する",
    tags: ["Dashboard"],
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: DashboardSummaryResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });
}
