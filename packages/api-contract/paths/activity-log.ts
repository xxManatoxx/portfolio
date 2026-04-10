import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { ActivityLogListResponseSchema } from "../schemas/activity-log";
import { pickErrorResponses } from "./_error-responses";

export function registerActivityLogPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/activity_logs - アクティビティログ一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/activity_logs",
    summary: "アクティビティログ一覧取得",
    description: "ワークスペース内の操作履歴を発生日時の降順で取得する",
    tags: ["Activity Logs"],
    request: {
      query: z.object({
        page: z.string().optional().openapi({
          description: "ページ番号",
          example: "1",
        }),
        per_page: z.string().optional().openapi({
          description: "1ページあたりの件数",
          example: "20",
        }),
      }),
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ActivityLogListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });
}
