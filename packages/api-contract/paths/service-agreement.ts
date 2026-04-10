import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  ServiceAgreementSchema,
  CreateServiceAgreementRequestSchema,
  UpdateServiceAgreementRequestSchema,
} from "../schemas/service-agreement";
import { pickErrorResponses } from "./_error-responses";

const MemberIdParam = z.object({
  member_id: z.uuid().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
});

export function registerServiceAgreementPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/members/:member_id/service_agreement - 稼働契約取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/members/{member_id}/service_agreement",
    summary: "稼働契約取得",
    description: "指定メンバーの稼働契約マスタを取得する",
    tags: ["Service Agreements"],
    request: {
      params: MemberIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ServiceAgreementSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });

  // POST /api/v1/members/:member_id/service_agreement - 稼働契約作成
  registry.registerPath({
    method: "post",
    path: "/api/v1/members/{member_id}/service_agreement",
    summary: "稼働契約作成",
    description: "指定メンバーの稼働契約マスタを作成する（1メンバー1件）",
    tags: ["Service Agreements"],
    request: {
      params: MemberIdParam,
      body: {
        content: {
          "application/json": {
            schema: CreateServiceAgreementRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: ServiceAgreementSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // PATCH /api/v1/members/:member_id/service_agreement - 稼働契約更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/members/{member_id}/service_agreement",
    summary: "稼働契約更新",
    description: "指定メンバーの稼働契約マスタを更新する",
    tags: ["Service Agreements"],
    request: {
      params: MemberIdParam,
      body: {
        content: {
          "application/json": {
            schema: UpdateServiceAgreementRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: ServiceAgreementSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });
}
