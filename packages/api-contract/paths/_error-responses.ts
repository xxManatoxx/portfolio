import { ErrorResponseSchema, ValidationErrorResponseSchema } from "../schemas/error";

export const errorResponses = {
  401: {
    description: "認証エラー",
    content: { "application/json": { schema: ErrorResponseSchema } },
  },
  403: {
    description: "認可エラー",
    content: { "application/json": { schema: ErrorResponseSchema } },
  },
  404: {
    description: "リソース未存在",
    content: { "application/json": { schema: ErrorResponseSchema } },
  },
  422: {
    description: "バリデーションエラー",
    content: { "application/json": { schema: ValidationErrorResponseSchema } },
  },
} as const;

/** 指定したステータスコードのエラーレスポンスだけを取り出す */
export function pickErrorResponses<T extends keyof typeof errorResponses>(
  ...codes: T[]
): Pick<typeof errorResponses, T> {
  return Object.fromEntries(
    codes.map((code) => [code, errorResponses[code]])
  ) as Pick<typeof errorResponses, T>;
}
