import { getHealthCheck } from "@portfolio/api-contract";
import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";

import { server } from "../mocks/node";

test("API Client - health_check endpoint is correctly mocked by MSW", async () => {
  server.use(
    http.get("http://localhost:3000/health_check", () => {
      return HttpResponse.json({ status: "ok" });
    }),
  );

  const res = await getHealthCheck();

  expect(res).toBeDefined();
  expect(typeof res).toBe("object");
  expect(res).toEqual({ status: "ok" });
});
