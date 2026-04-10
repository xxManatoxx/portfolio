import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { HealthCheckSchema } from "../schemas/health-check";

export function registerHealthCheckPaths(registry: OpenAPIRegistry) {
  registry.registerPath({
    method: "get",
    path: "/health_check",
    summary: "Health check endpoint",
    description: "Returns the status of the API server",
    responses: {
      200: {
        description: "OK",
        content: {
          "application/json": {
            schema: HealthCheckSchema,
          },
        },
      },
    },
  });
}
