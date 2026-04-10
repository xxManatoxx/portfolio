import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  PaymentMethodSchema,
  PaymentMethodListResponseSchema,
  CreatePaymentMethodRequestSchema,
  UpdatePaymentMethodRequestSchema,
} from "../schemas/payment-method";
import { pickErrorResponses } from "./_error-responses";

const PaymentMethodIdParam = z.object({
  id: z.uuid().openapi({ example: "01961f5e-d3c4-7d5d-b14e-6f7a8b9c0d1e" }),
});

export function registerPaymentMethodPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/payment_methods - 決済手段一覧取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/payment_methods",
    summary: "決済手段一覧取得",
    description: "プロジェク内の決済手段一覧を取得する。デジタルアセットの場合は現在高も含む",
    tags: ["Payment Methods"],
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
            schema: PaymentMethodListResponseSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // GET /api/v1/payment_methods/:id - 決済手段詳細取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/payment_methods/{id}",
    summary: "決済手段詳細取得",
    description: "決済手段の詳細情報を取得する。法人決済固有設定やデジタルアセット現在高を含む",
    tags: ["Payment Methods"],
    request: {
      params: PaymentMethodIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: PaymentMethodSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });

  // POST /api/v1/payment_methods - 決済手段作成
  registry.registerPath({
    method: "post",
    path: "/api/v1/payment_methods",
    summary: "決済手段作成",
    description: "新しい決済手段を作成する。種別が institutional_billing の場合は法人決済固有設定も同時作成、digital_asset の場合は digital_asset_account も同時作成",
    tags: ["Payment Methods"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: CreatePaymentMethodRequestSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: "Created",
        content: {
          "application/json": {
            schema: PaymentMethodSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });

  // PATCH /api/v1/payment_methods/:id - 決済手段更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/payment_methods/{id}",
    summary: "決済手段更新",
    description: "決済手段の名称や固有設定を更新する。種別（method_type）は変更不可",
    tags: ["Payment Methods"],
    request: {
      params: PaymentMethodIdParam,
      body: {
        content: {
          "application/json": {
            schema: UpdatePaymentMethodRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: PaymentMethodSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404, 422),
    },
  });

  // PATCH /api/v1/payment_methods/:id/archive - 決済手段アーカイブ
  registry.registerPath({
    method: "patch",
    path: "/api/v1/payment_methods/{id}/archive",
    summary: "決済手段アーカイブ",
    description: "決済手段を論理削除する。過去のリソース Entry からの参照は維持される",
    tags: ["Payment Methods"],
    request: {
      params: PaymentMethodIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: PaymentMethodSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });

  // PATCH /api/v1/payment_methods/:id/restore - 決済手段復元
  registry.registerPath({
    method: "patch",
    path: "/api/v1/payment_methods/{id}/restore",
    summary: "決済手段復元",
    description: "アーカイブ済み決済手段を復元する",
    tags: ["Payment Methods"],
    request: {
      params: PaymentMethodIdParam,
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: PaymentMethodSchema,
          },
        },
      },
      ...pickErrorResponses(401, 404),
    },
  });
}
