import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { DigitalAssetTransactionListResponseSchema } from "../schemas/digital-asset-transaction";
import { pickErrorResponses } from "./_error-responses";

const PaymentMethodIdParam = z.object({
  payment_method_id: z.uuid().openapi({ example: "01961f5e-d3c4-7d5d-b14e-6f7a8b9c0d1e" }),
});

export function registerDigitalAssetTransactionPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/payment_methods/:payment_method_id/digital_asset_transactions - デジタルアセット取引履歴取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/payment_methods/{payment_method_id}/digital_asset_transactions",
    summary: "デジタルアセット取引履歴取得",
    description: "指定されたデジタルアセット決済手段の供給・利用履歴を取得する。現在高・月別集計も含む",
    tags: ["Digital Asset Transactions"],
    request: {
      params: PaymentMethodIdParam,
      query: z.object({
        month: z.string().regex(/^\d{4}-\d{2}$/).optional().openapi({
          description: "対象月（yyyy-MM形式）。未指定の場合は当月",
          example: "2026-04",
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
            schema: DigitalAssetTransactionListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });
}
