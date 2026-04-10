#!/usr/bin/env bash
# .claude/rules/ → .agents/rules/ へコピーし、
# 1. フロントマターを Claude Code 形式から Antigravity 形式に変換
# 2. 本文中の .claude/ パス参照を .agents/ に置換
# 3. すべてのファイルを .agents/rules/ 直下にフラット化して配置（Antigravity 認識用）
#
# Claude Code 形式:
#   ---
#   alwaysApply: true/false
#   paths: "web/src/**, backend/app/**"
#   ---
#
# Antigravity 形式:
#   ---
#   trigger: always_on / model_decision
#   description: ルールの説明（# 見出しから自動抽出）
#   ---

set -euo pipefail

SRC_DIR=".claude/rules"
DEST_DIR=".agents/rules"

# 出力先を一度クリーンアップ
rm -rf "$DEST_DIR"
mkdir -p "$DEST_DIR"

# .claude/rules 配下の全ファイルを再帰的に処理
find "$SRC_DIR" -name '*.md' | while read -r src_file; do
  # フロントマターが存在するか確認（先頭が --- で始まるか）
  if ! head -1 "$src_file" | grep -q '^---$'; then
    continue
  fi

  # SRC_DIR からの相対パスを取得 (例: frontend/architecture.md)
  rel_path=${src_file#$SRC_DIR/}
  # / を - に変換してフラットなファイル名を生成 (例: frontend-architecture.md)
  dest_filename=$(echo "$rel_path" | sed 's/\//-/g')
  dest_file="$DEST_DIR/$dest_filename"

  # alwaysApply の値を取得
  always_apply=$(sed -n '2,/^---$/{ s/^alwaysApply: *//p; }' "$src_file")

  # trigger を決定
  if [ "$always_apply" = "true" ]; then
    trigger="always_on"
  else
    trigger="model_decision"
  fi

  # 最初の # 見出しから description を抽出
  description=$(grep -m 1 '^# ' "$src_file" | sed 's/^# //')
  if [ -z "$description" ]; then
    description="$(basename "$src_file" .md)"
  fi

  # 新しいフロントマター + 本文（パス置換済み）を生成
  tmp=$(mktemp)
  {
    echo "---"
    echo "trigger: $trigger"
    echo "description: \"$description\""
    echo "---"
    awk 'BEGIN{c=0} /^---$/{c++; next} c>=2{print}' "$src_file"
  } | sed \
    -e 's|\.claude/rules/|.agents/rules/|g' \
    -e 's|\.claude/skills/|.agents/skills/|g' \
    -e 's|\.claude/agents/|.agents/workflows/|g' \
    > "$tmp"

  mv "$tmp" "$dest_file"
done

echo "Converted and flattened rules for Antigravity: $DEST_DIR/"
