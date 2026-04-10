import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

// --- ユーザー ---

export const UserSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-a5c0-7d2a-8e1b-3c4d5e6f7a8b" }),
    email: z.string().email().openapi({ example: "taro@example.com" }),
    display_name: z.string().openapi({ example: "山田太郎" }),
    created_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("User");

// --- ユーザー個人設定 ---

export const ThemeSchema = z
  .enum([
    "starfield",
    "aurora",
    "sakura",
    "ocean",
    "forest",
    "sunset",
    "lavender",
    "monochrome",
    "citrus",
    "mint",
    "ember",
    "arctic",
  ])
  .openapi("Theme");

export const UserSettingsSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-b2d1-7e3b-9a2c-4d5e6f7a8b9c" }),
    theme: ThemeSchema.openapi({
      description: "テーマ設定。デフォルトは starfield（星空）",
      example: "starfield",
    }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("UserSettings");

export const UpdateUserSettingsRequestSchema = z
  .object({
    theme: ThemeSchema.openapi({
      description: "変更するテーマキー",
      example: "aurora",
    }),
  })
  .openapi("UpdateUserSettingsRequest");
