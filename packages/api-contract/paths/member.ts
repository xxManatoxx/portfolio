import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import {
  MemberSchema,
  MemberListResponseSchema,
  CreateMemberRequestSchema,
  UpdateMemberRequestSchema,
} from "../schemas/member";
import { pickErrorResponses } from "./_error-responses";

export function registerMemberPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/members - メンバー一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/members",
    summary: "メンバー一覧取得",
    description: "現在のワークスペース内の全メンバーを取得する",
    tags: ["Members"],
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: MemberListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // POST /api/v1/members - メンバー追加
  registry.registerPath({
    method: "post",
    path: "/api/v1/members",
    summary: "メンバー追加",
    description: "ワークスペースに新しいメンバーを追加する。emailを指定するとUser紐付けありのメンバーとして作成",
    tags: ["Members"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: CreateMemberRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: MemberSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // PATCH /api/v1/members/:id - メンバー更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/members/{id}",
    summary: "メンバー更新",
    description: "メンバーの名前やロールを更新する",
    tags: ["Members"],
    request: {
      params: registry.register(
        "MemberPathParams",
        MemberSchema.pick({ id: true })
      ),
      body: {
        content: {
          "application/json": {
            schema: UpdateMemberRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: MemberSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404, 422),
    },
  });
}
