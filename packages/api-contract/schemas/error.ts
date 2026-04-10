import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

// 共通エラーレスポンス（RFC 7807 Problem Details）
export const ErrorResponseSchema = z
  .object({
    type: z.string().openapi({ example: "https://example.com/errors/not_found" }),
    title: z.string().openapi({ example: "Not Found" }),
    status: z.number().int().openapi({ example: 404 }),
    detail: z.string().openapi({ example: "データが見つかりませんでした" }),
  })
  .openapi("ErrorResponse");

// バリデーションエラーレスポンス（RFC 7807 + field errors）
export const ValidationErrorResponseSchema = ErrorResponseSchema
  .extend({
    errors: z.array(
      z.object({
        field: z.string().openapi({ example: "name" }),
        message: z.string().openapi({ example: "を入力してください" }),
      })
    ),
  })
  .openapi("ValidationErrorResponse");
