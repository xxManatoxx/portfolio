import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { ItemListResponseSchema, ItemSortSchema } from "../schemas/resource-entry";
import { pickErrorResponses } from "./_error-responses";

export function registerResourceEntryPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/resource-entries - Resource Entry 一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/resource-entries",
    summary: "Resource Entry 一覧取得",
    description: "プロジェクト内の Resource Entry 一覧を取得する。計上日（Posting Date）の降順でソート。各種フィルタ対応",
    tags: ["ResourceEntries"],
    request: {
      query: z.object({
        month: z.string().regex(/^\d{4}-\d{2}$/).optional().openapi({
          description: "対象月（yyyy-MM形式）。計上日基準。未指定の場合は当月",
          example: "2026-04",
        }),
        category_id: z.string().optional().openapi({
          description: "カテゴリIDでフィルタ",
          example: "01961f5e-c2b3-7d4c-a03d-5e6f7a8b9c0d",
        }),
        payment_method_id: z.string().optional().openapi({
          description: "決済手段IDでフィルタ",
          example: "01961f5e-d3c4-7d5d-b14e-6f7a8b9c0d1e",
        }),
        allocation_tag_id: z.string().optional().openapi({
          description: "Allocation Tag IDでフィルタ",
          example: "01961f5e-a1b2-7c3d-8e4f-5a6b7c8d9e0f",
        }),
        item_type: z.enum(["supply", "allocation"]).optional().openapi({
          description: "リソース種別でフィルタ",
          example: "allocation",
        }),
        status: z.enum(["planned", "committed"]).optional().openapi({
          description: "ステータスでフィルタ",
          example: "planned",
        }),
        effective_date_before: z.string().date().optional().openapi({
          description: "計上日がこの日付以前の Entry に絞る（確認待ち用）",
          example: "2026-04-01",
        }),
        sort: ItemSortSchema.optional().openapi({
          description: "並び替え。未指定の場合は effective_date_desc",
          example: "effective_date_desc",
        }),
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
            schema: ItemListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });
}
