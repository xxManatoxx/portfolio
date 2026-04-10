import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  AllocationTagSchema,
  AllocationTagListResponseSchema,
  CreateAllocationTagRequestSchema,
  UpdateAllocationTagRequestSchema,
} from "../schemas/allocation-tag";
import { pickErrorResponses } from "./_error-responses";

const AllocationTagIdParam = z.object({
  id: z.uuid().openapi({ example: "01961f5e-a1b2-7c3d-8e4f-5a6b7c8d9e0f" }),
});

export function registerAllocationTagPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/allocation_tags - Allocation Tag 一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/allocation_tags",
    summary: "Allocation Tag 一覧取得",
    description: "プロジェクト内の Allocation Tag 一覧を取得する。include_archived=true でアーカイブ済みも含めて取得可能",
    tags: ["AllocationTags"],
    request: {
      query: z.object({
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
            schema: AllocationTagListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // POST /api/v1/allocation_tags - Allocation Tag 作成
  registry.registerPath({
    method: "post",
    path: "/api/v1/allocation_tags",
    summary: "Allocation Tag 作成",
    description: "新しい Allocation Tag を作成する。プロジェクトごとにユーザーが自由に定義可能",
    tags: ["AllocationTags"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: CreateAllocationTagRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: AllocationTagSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // PATCH /api/v1/allocation_tags/:id - Allocation Tag 更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/allocation_tags/{id}",
    summary: "Allocation Tag 更新",
    description: "Allocation Tag の名前・表示順を更新する",
    tags: ["AllocationTags"],
    request: {
      params: AllocationTagIdParam,
      body: {
        content: {
          "application/json": {
            schema: UpdateAllocationTagRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: AllocationTagSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404, 422),
    },
  });

  // PATCH /api/v1/allocation_tags/:id/archive - Allocation Tag アーカイブ
  registry.registerPath({
    method: "patch",
    path: "/api/v1/allocation_tags/{id}/archive",
    summary: "Allocation Tag アーカイブ",
    description: "Allocation Tag を論理削除（archived_at を設定）する。過去の Entry からの参照は維持される",
    tags: ["AllocationTags"],
    request: {
      params: AllocationTagIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: AllocationTagSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });

  // PATCH /api/v1/allocation_tags/:id/restore - Allocation Tag 復元
  registry.registerPath({
    method: "patch",
    path: "/api/v1/allocation_tags/{id}/restore",
    summary: "Allocation Tag 復元",
    description: "アーカイブ済み Allocation Tag を復元（archived_at を NULL に戻す）する",
    tags: ["AllocationTags"],
    request: {
      params: AllocationTagIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: AllocationTagSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });
}
