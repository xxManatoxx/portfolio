import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: {
      target: "./openapi.json",
    },
    output: {
      mode: "split",
      target: "./generated/client.ts",
      schemas: "./generated/types",
      client: "react-query",
      mock: {
        type: "msw",
        delay: false,
      },
      override: {
        mutator: {
          path: "./custom-fetch.ts",
          name: "customFetch",
        },
        query: {
          useQuery: true,
          useSuspenseQuery: true,
        },
      },
    },
  },
});
