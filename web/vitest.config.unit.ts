import path from "node:path";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const dirname =
  typeof __dirname !== "undefined"
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.join(dirname, "src"),
      "@portfolio/api-contract": path.join(dirname, "..", "packages", "api-contract"),
      "@tanstack/react-query": path.join(dirname, "node_modules", "@tanstack", "react-query"),
      // next-intl (ESM) が next/navigation を拡張子なしで import するため、
      // vitest (Node ESM) で解決できない。明示的に .js 付きパスにエイリアスする
      "next/navigation": path.join(dirname, "node_modules/next/navigation.js"),
      "next/headers": path.join(dirname, "node_modules/next/headers.js"),
    },
  },
  test: {
    name: "unit",
    globals: true,
    environment: "jsdom",
    setupFiles: [path.join(dirname, "src/test/setup.ts")],
    include: ["src/**/*.test.{ts,tsx}"],
    server: {
      deps: {
        // next-intl が ESM で next/navigation を拡張子なし import するため
        // Node ESM で解決できない。inline 化して vitest の alias を適用する
        inline: ["next-intl"],
      },
    },
  },
});
