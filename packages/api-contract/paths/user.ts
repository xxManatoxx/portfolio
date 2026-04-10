import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import {
  UserSchema,
  UserSettingsSchema,
  UpdateUserSettingsRequestSchema,
} from "../schemas/user";
import { pickErrorResponses } from "./_error-responses";

export function registerUserPaths(registry: OpenAPIRegistry) {
  // GET /api/v1/users/me - 現在のユーザー情報取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/users/me",
    summary: "現在のユーザー情報取得",
    description:
      "Firebase Auth トークンから特定した認証済みユーザーの情報を返す。ログイン後の初回同期やプロフィール表示に使用する",
    tags: ["Users"],
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: UserSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // GET /api/v1/user_settings - 現在のユーザーの個人設定取得
  registry.registerPath({
    method: "get",
    path: "/api/v1/user_settings",
    summary: "ユーザー個人設定取得",
    description:
      "認証済みユーザーの個人設定（テーマ等）を取得する。設定はProject Dashboardをまたいで共通。設定画面の個人設定タブで使用する",
    tags: ["Users"],
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: UserSettingsSchema,
          },
        },
      },
      ...pickErrorResponses(401),
    },
  });

  // PATCH /api/v1/user_settings - 現在のユーザーの個人設定更新
  registry.registerPath({
    method: "patch",
    path: "/api/v1/user_settings",
    summary: "ユーザー個人設定更新",
    description:
      "認証済みユーザーの個人設定（テーマ等）を更新する。設定はProject Dashboardをまたいで共通のため X-Project-Id ヘッダー不要",
    tags: ["Users"],
    request: {
      body: {
        content: {
          "application/json": {
            schema: UpdateUserSettingsRequestSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: UserSettingsSchema,
          },
        },
      },
      ...pickErrorResponses(401, 422),
    },
  });
}
