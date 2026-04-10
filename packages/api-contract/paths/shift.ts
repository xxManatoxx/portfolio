import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  ShiftSchema,
  ShiftListResponseSchema,
  CreateShiftRequestSchema,
  UpdateShiftRequestSchema,
  CancelShiftRequestSchema,
} from "../schemas/shift";
import { pickErrorResponses } from "./_error-responses";

const ShiftIdParam = z.object({
  id: z.uuid().openapi({ example: "01961f5f-d4e5-7dbd-b7a4-2f3a4b5c6d7e" }),
});

export function registerShiftPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/shifts - シフト一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/shifts",
    summary: "シフト一覧取得",
    description: "Project Dashboard内のシフト一覧を取得する。月次表示・メンバーフィルタ対応。Supply見込み合計も含む",
    tags: ["Shifts"],
    request: {
      query: z.object({
        month: z.string().regex(/^\d{4}-\d{2}$/).optional().openapi({
          description: "対象月（yyyy-MM形式）。work_date基準。未指定の場合は当月",
          example: "2026-04",
        }),
        member_id: z.string().optional().openapi({
          description: "メンバーIDでフィルタ",
          example: "1",
        }),
        page: z.string().optional().openapi({
          description: "ページ番号",
          example: "1",
        }),
        per_page: z.string().optional().openapi({
          description: "1ページあたりの件数",
          example: "50",
        }),
      }),
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ShiftListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // POST /api/v1/shifts - シフト作成
  registry.registerPath({
    method: "post",
    path: "/api/v1/shifts",
    summary: "シフト作成",
    description: "新しいシフトを作成する。同一トランザクション内でSupply予定（ResourceEntry: status=scheduled）を自動生成し、shifts.item_id で紐付ける",
    tags: ["Shifts"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: CreateShiftRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: ShiftSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // PATCH /api/v1/shifts/:id - シフト更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/shifts/{id}",
    summary: "シフト更新",
    description: "既存シフトの勤務時間等を更新する。紐付くSupply予定のResourceEntry（ResourceEntry）も同期更新される",
    tags: ["Shifts"],
    request: {
      params: ShiftIdParam,
      body: {
        content: {
          "application/json": {
            schema: UpdateShiftRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ShiftSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404, 422),
    },
  });

  // PATCH /api/v1/shifts/:id/cancel - シフトキャンセル
  registry.registerPath({
    method: "patch",
    path: "/api/v1/shifts/{id}/cancel",
    summary: "シフトキャンセル",
    description: "シフトをキャンセルする。キャンセル理由は必須。紐付くSupply予定のResourceEntry（ResourceEntry）のValueを0円に更新する",
    tags: ["Shifts"],
    request: {
      params: ShiftIdParam,
      body: {
        content: {
          "application/json": {
            schema: CancelShiftRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ShiftSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404, 422),
    },
  });
}
