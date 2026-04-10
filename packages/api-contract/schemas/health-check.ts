import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const HealthCheckSchema = z
  .object({
    status: z.string().optional().openapi({ example: "ok" }),
    version: z.string().optional().openapi({ example: "1.0.0" }),
  })
  .openapi("HealthCheck");
