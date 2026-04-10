import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import {
  ProjectSchema,
  ProjectListResponseSchema,
  CreateProjectRequestSchema,
  UpdateProjectRequestSchema,
} from "../schemas/project";
import { pickErrorResponses } from "./_error-responses";

export function registerProjectPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/projects - 所属Project Dashboard一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/projects",
    summary: "所属Project Dashboard一覧取得",
    description: "認証ユーザーが所属する全Project Dashboard（project）を取得する",
    tags: ["Projects"],
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ProjectListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // POST /api/v1/projects - Project Dashboard新規作成
  registry.registerPath({
    method: "post",
    path: "/api/v1/projects",
    summary: "Project Dashboard新規作成",
    description: "新しいProject Dashboardを作成し、作成者を admin メンバーとして登録する",
    tags: ["Projects"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: CreateProjectRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: ProjectSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // PATCH /api/v1/projects/current - 現在のProject Dashboard情報更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/projects/current",
    summary: "現在のProject Dashboard情報更新",
    description: "X-Project-Id ヘッダーで指定された現在のProject Dashboardの情報を更新する",
    tags: ["Projects"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: UpdateProjectRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ProjectSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });
}
