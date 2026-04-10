import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OpenApiGeneratorV31 } from "@asteasolutions/zod-to-openapi";
import { registry, openApiDocument } from "./openapi";

const generator = new OpenApiGeneratorV31(registry.definitions);
const doc = generator.generateDocument(openApiDocument);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.resolve(__dirname, "openapi.json");
fs.writeFileSync(outputPath, JSON.stringify(doc, null, 2) + "\n");

console.log(`Generated: ${outputPath}`);
