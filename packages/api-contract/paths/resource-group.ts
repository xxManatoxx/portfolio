import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  ItemGroupResponseSchema,
  CreateItemGroupRequestSchema,
  UpdateItemGroupRequestSchema,
  BulkCreateItemsRequestSchema,
  BulkCreateItemsResponseSchema,
} from "../schemas/resource-entry";
import { pickErrorResponses } from "./_error-responses";

const ResourceGroupIdParam = z.object({
  id: z.uuid().openapi({ example: "01961f5f-a1b2-7d8a-e471-9c0d1e2f3a4b" }),
});

export function registerResourceGroupPaths(registry: OpenAPIRegistry) {
  // POST /api/v1/resource-groups - Resource Group 作成（単件・分割配分）
  registry.registerPath({
    method: "post",
    path: "/api/v1/resource-groups",
    summary: "Resource Group 作成",
    description:
      "新しいリソース配分グループを作成する。単件登録（N=1）・分割配分（N>1）は同一エンドポイント。値は正の整数で受け付け、item_type（supply/allocation）で種別を区別する",
    tags: ["ResourceGroups"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: CreateItemGroupRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: ItemGroupResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // GET /api/v1/resource-groups/:id - Resource Group 詳細取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/resource-groups/{id}",
    summary: "Resource Group 詳細取得",
    description:
      "リソース配分グループの詳細を取得する。グループに属する Entry 一覧を含む",
    tags: ["ResourceGroups"],
    request: {
      params: ResourceGroupIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ItemGroupResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });

  // PATCH /api/v1/resource-groups/:id - Resource Group 更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/resource-groups/{id}",
    summary: "Resource Group 更新",
    description:
      "リソース配分グループを更新する。グループ名と配下の Entry 一覧を置換する",
    tags: ["ResourceGroups"],
    request: {
      params: ResourceGroupIdParam,
      body: {
        content: {
          "application/json": {
            schema: UpdateItemGroupRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ItemGroupResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404, 422),
    },
  });

  // DELETE /api/v1/resource-groups/:id - Resource Group 削除
  registry.registerPath({
    method: "delete",
    path: "/api/v1/resource-groups/{id}",
    summary: "Resource Group 削除",
    description:
      "リソース配分グループを物理削除する。配下の Entry も CASCADE で削除される",
    tags: ["ResourceGroups"],
    request: {
      params: ResourceGroupIdParam,
    },
    responses: {
      204: {
        description: "No Content",
      },
      ...pickErrorResponses(401, 404),
    },
  });

  // POST /api/v1/resource-groups/bulk - Resource Group 一括登録（定期配分）
  registry.registerPath({
    method: "post",
    path: "/api/v1/resource-groups/bulk",
    summary: "Resource Group 一括登録",
    description:
      "サブスク・固定費等の定期配分を複数月分一括登録する。開始月〜終了月の期間ぶん、独立した Resource Group を生成する。全レコードは status=planned で作成",
    tags: ["ResourceGroups"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: BulkCreateItemsRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: BulkCreateItemsResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });
}
