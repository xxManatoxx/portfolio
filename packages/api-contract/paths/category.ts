import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  CategorySchema,
  CategoryListResponseSchema,
  CreateCategoryRequestSchema,
  UpdateCategoryRequestSchema,
} from "../schemas/category";
import { pickErrorResponses } from "./_error-responses";

const CategoryIdParam = z.object({
  id: z.uuid().openapi({ example: "01961f5e-c2b3-7d4c-a03d-5e6f7a8b9c0d" }),
});

export function registerCategoryPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/categories - カテゴリ一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/categories",
    summary: "カテゴリ一覧取得",
    description: "プロジェク内のカテゴリ一覧を取得する。クエリパラメータでリソース種別・アーカイブ状態をフィルタ可能",
    tags: ["Categories"],
    request: {
      query: z.object({
        item_type: z.enum(["supply", "allocation"]).optional().openapi({
          description: "リソース種別でフィルタ",
          example: "allocation",
        }),
        include_archived: z.enum(["true", "false"]).optional().openapi({
          description: "アーカイブ済みを含めるか",
          example: "false",
        }),
      }),
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: CategoryListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // POST /api/v1/categories - カテゴリ作成
  registry.registerPath({
    method: "post",
    path: "/api/v1/categories",
    summary: "カテゴリ作成",
    description: "新しいカテゴリを作成する",
    tags: ["Categories"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: CreateCategoryRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: CategorySchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // PATCH /api/v1/categories/:id - カテゴリ更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/categories/{id}",
    summary: "カテゴリ更新",
    description: "カテゴリの名前・アイコン・表示順を更新する",
    tags: ["Categories"],
    request: {
      params: CategoryIdParam,
      body: {
        content: {
          "application/json": {
            schema: UpdateCategoryRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: CategorySchema,
          },
        },
      },
      ...pickErrorResponses(401, 404, 422),
    },
  });

  // PATCH /api/v1/categories/:id/archive - カテゴリアーカイブ
  registry.registerPath({
    method: "patch",
    path: "/api/v1/categories/{id}/archive",
    summary: "カテゴリアーカイブ",
    description: "カテゴリを論理削除（archived_at を設定）する。過去の Entry からの参照は維持される",
    tags: ["Categories"],
    request: {
      params: CategoryIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: CategorySchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });

  // PATCH /api/v1/categories/:id/restore - カテゴリ復元
  registry.registerPath({
    method: "patch",
    path: "/api/v1/categories/{id}/restore",
    summary: "カテゴリ復元",
    description: "アーカイブ済みカテゴリを復元（archived_at を NULL に戻す）する",
    tags: ["Categories"],
    request: {
      params: CategoryIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: CategorySchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });
}
