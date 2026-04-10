/**
 * package.json 内のプラットフォーム固有パッケージを検出する。
 *
 * 使い方:
 *   node scripts/check-platform-packages.mjs [file ...]
 *
 * 引数なしの場合はワークスペース内の全 package.json を検査する。
 * 終了コード 0 = 問題なし, 1 = 検出あり
 */

import { readFileSync, existsSync } from "fs";
import { execSync } from "child_process";
import { resolve } from "path";

/** プラットフォーム固有バインディングの検出パターン */
const PLATFORM_RE =
  /@(rolldown|esbuild|swc|parcel)\/[^"]*-(darwin|linux|win32|android|freebsd|netbsd|openbsd|sunos)|binding-(darwin|linux|win32|android|arm64-msvc|x64-msvc)/;

/** 検査対象の dependency セクション */
const SECTIONS = ["dependencies", "devDependencies"];

/**
 * ワークスペースルート + 各 workspace の package.json パスを返す
 */
function findPackageJsonFiles() {
  const root = resolve(import.meta.dirname, "..");
  const rootPkg = resolve(root, "package.json");
  const files = [rootPkg];

  try {
    const output = execSync("npm query .workspace --json", {
      cwd: root,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    const workspaces = JSON.parse(output);
    for (const ws of workspaces) {
      if (ws.path) {
        files.push(resolve(ws.path, "package.json"));
      }
    }
  } catch {
    // npm workspaces が無い場合はルートのみ
  }

  return files.filter((f) => existsSync(f));
}

// --- main ---
const files =
  process.argv.length > 2 ? process.argv.slice(2) : findPackageJsonFiles();

let found = false;

for (const file of files) {
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    continue;
  }

  for (const section of SECTIONS) {
    for (const name of Object.keys(pkg[section] || {})) {
      if (PLATFORM_RE.test(name)) {
        console.error(`[${file}] ${section}: ${name}`);
        found = true;
      }
    }
  }
}

if (found) {
  console.error(
    "\nError: プラットフォーム固有パッケージが検出されました。",
    "\nこれらはライブラリ本体の optionalDependencies で自動解決されるため、",
    "dependencies / devDependencies から削除してください。"
  );
  process.exit(1);
}
