import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const MemberRoleSchema = z
  .enum(["admin", "editor", "viewer"])
  .openapi("MemberRole");

export const MemberSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-b1a2-7d3b-9f2c-4d5e6f7a8b9c" }),
    name: z.string().openapi({ example: "山田太郎" }),
    role: MemberRoleSchema,
    has_user: z.boolean().openapi({
      description: "User紐付けの有無。true=招待済みメンバー、false=タグ付け専用プロファイル",
      example: true,
    }),
    has_work_contract: z.boolean().openapi({
      description: "勤務条件マスタの設定有無",
      example: true,
    }),
    created_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("Member");

export const MemberListResponseSchema = z
  .object({
    members: z.array(MemberSchema),
  })
  .openapi("MemberListResponse");

export const CreateMemberRequestSchema = z
  .object({
    name: z.string().min(1).max(50).openapi({ example: "山田太郎" }),
    role: MemberRoleSchema.optional().openapi({ example: "admin" }),
    email: z.string().email().optional().openapi({
      description: "招待メールアドレス。指定するとUser紐付けありのメンバーとして作成",
      example: "taro@example.com",
    }),
  })
  .openapi("CreateMemberRequest");

export const UpdateMemberRequestSchema = z
  .object({
    name: z.string().min(1).max(50).optional().openapi({ example: "山田太郎" }),
    role: MemberRoleSchema.optional(),
  })
  .openapi("UpdateMemberRequest");
