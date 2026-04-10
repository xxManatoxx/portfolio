/**
 * openapi.json の enum 値と enum-labels.ts のラベルをマージし、
 * 共有 JSON・FE 用 TS・BE 用 JSON を生成する。
 *
 * 生成物:
 *   packages/api-contract/generated/enums.json  — FE/BE 共有の enum 定義
 *   packages/api-contract/generated/enum-labels.ts — FE 用ラベル定数
 *   backend/app/constants/enums.json — BE 用コピー（Rails が読み込む）
 *
 * 実行: npx tsx packages/api-contract/generate-enums.ts
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { enumLabels } from "./enum-labels";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const openapiPath = path.resolve(__dirname, "openapi.json");
const jsonOutputPath = path.resolve(__dirname, "generated/enums.json");
const tsOutputPath = path.resolve(__dirname, "generated/enum-labels.ts");
const beOutputPath = path.resolve(
  __dirname,
  "../../backend/app/constants/enums.json"
);

// --- 1. openapi.json から string enum を抽出 ---
const doc = JSON.parse(fs.readFileSync(openapiPath, "utf-8"));
const schemas = doc.components?.schemas ?? {};

type EnumItem = {
  values: string[];
  labels: Record<string, string>;
};

const enums: Record<string, EnumItem> = {};

for (const [name, schema] of Object.entries<any>(schemas)) {
  if (schema.type === "string" && Array.isArray(schema.enum)) {
    const values: string[] = schema.enum.filter(
      (v: unknown) => v !== null
    );
    const labels = enumLabels[name] ?? {};

    // ラベルの漏れを検出
    for (const v of values) {
      if (!labels[v]) {
        console.warn(
          `WARNING: label missing for ${name}.${v} — add it to enum-labels.ts`
        );
      }
    }

    enums[name] = { values, labels };
  }
}

// --- 2. 共有 JSON を生成 ---
const jsonContent = JSON.stringify(enums, null, 2) + "\n";
fs.mkdirSync(path.dirname(jsonOutputPath), { recursive: true });
fs.writeFileSync(jsonOutputPath, jsonContent);
console.log(`Generated: ${jsonOutputPath}`);

// --- 3. BE 用 JSON をコピー ---
fs.mkdirSync(path.dirname(beOutputPath), { recursive: true });
fs.writeFileSync(beOutputPath, jsonContent);
console.log(`Generated: ${beOutputPath}`);

// --- 4. FE 用 TS ラベル定数を生成 ---
// PascalCase → SCREAMING_SNAKE_CASE
function toScreamingSnake(s: string): string {
  return s.replace(/([a-z])([A-Z])/g, "$1_$2").toUpperCase();
}

const tsLines = [
  "// Auto-generated from enum-labels.ts + openapi.json — DO NOT EDIT",
  "// Regenerate: make api-gen",
  "",
  'import type * as Types from "./types";',
  "",
];

for (const [name, item] of Object.entries(enums)) {
  const constName = `${toScreamingSnake(name)}_LABELS`;

  // 型の参照: generated/types に存在する enum 型名を使う
  const typeName = `Types.${name}`;

  tsLines.push(`export const ${constName}: Record<${typeName}, string> = {`);
  for (const v of item.values) {
    const label = item.labels[v] ?? v;
    tsLines.push(`  ${JSON.stringify(v)}: ${JSON.stringify(label)},`);
  }
  tsLines.push("} as const;");
  tsLines.push("");
}

fs.writeFileSync(tsOutputPath, tsLines.join("\n"));
console.log(`Generated: ${tsOutputPath}`);

console.log(`Done: ${Object.keys(enums).length} enums processed`);
