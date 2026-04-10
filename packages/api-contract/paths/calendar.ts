import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { CalendarDailyTotalsResponseSchema } from "../schemas/calendar";
import { pickErrorResponses } from "./_error-responses";

export function registerCalendarPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/calendar/daily_totals - リソース計画日別合計取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/calendar/daily_totals",
    summary: "リソース計画日別合計取得",
    description: "指定月のリソース供給・配分の合計値を取得する。計上日基準。月次の供給・配分合計も含む",
    tags: ["Calendar"],
    request: {
      query: z.object({
        month: z.string().regex(/^\d{4}-\d{2}$/).optional().openapi({
          description: "対象月（yyyy-MM形式）。未指定の場合は当月",
          example: "2026-04",
        }),
      }),
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: CalendarDailyTotalsResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });
}
