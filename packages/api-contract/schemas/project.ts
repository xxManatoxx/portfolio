import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

// --- 共通パーツ ---

export const PaginationMetaSchema = z
  .object({
    current_page: z.number().int().openapi({ example: 1 }),
    per_page: z.number().int().openapi({ example: 20 }),
    total_count: z.number().int().openapi({ example: 42 }),
    total_pages: z.number().int().openapi({ example: 3 }),
  })
  .openapi("PaginationMeta");

// --- Project Dashboard（Project）---

export const ProjectSchema = z
  .object({
    id: z.uuid().openapi({ example: "01961f5e-a5c0-7d2a-8e1b-3c4d5e6f7a8b" }),
    name: z.string().openapi({ example: "佐藤家のProject Dashboard" }),
    member_count: z.number().int().openapi({ example: 3 }),
    created_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
    updated_at: z.string().datetime().openapi({ example: "2026-01-01T00:00:00Z" }),
  })
  .openapi("Project");

export const ProjectListResponseSchema = z
  .object({
    projects: z.array(ProjectSchema),
  })
  .openapi("ProjectListResponse");

export const CreateProjectRequestSchema = z
  .object({
    name: z.string().min(1).max(50).openapi({ example: "佐藤家のProject Dashboard" }),
  })
  .openapi("CreateProjectRequest");

export const UpdateProjectRequestSchema = z
  .object({
    name: z.string().min(1).max(50).openapi({ example: "佐藤家のProject Dashboard（更新）" }),
  })
  .openapi("UpdateProjectRequest");
