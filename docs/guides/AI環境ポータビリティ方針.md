# AI 環境ポータビリティ方針

## 概要

本プロジェクトの `.claude/`（Claude Code）と `.agents/`（Antigravity）の構成は、プロジェクト固有のドメインロジックに依存しない設計になっている。
技術スタックが合致する（または採用する）新規プロジェクトに、そのまま持ち込んで運用できることを目指す。

## 前提となる技術スタック

以下のスタックを採用するプロジェクトで流用可能:

| レイヤー | 技術 |
|---|---|
| Frontend | Next.js (App Router) / TypeScript |
| Backend | Ruby on Rails (API モード) |
| API Contract | Zod → OpenAPI → Orval |
| Testing | Vitest + RTL (FE) / RSpec (BE) / Storybook |
| Infra | GCP / Terraform / Docker |

## ポータビリティマップ

```
.claude/
├── agents/          ← そのままコピー可（ドメイン非依存）
│   ├── designer-*      設計パイプライン（画面→DB→API）
│   ├── implementer     Skills 準拠の実装
│   ├── reviewer        Skills 準拠のレビュー
│   └── 壁打ち系        パネルディスカッション
├── skills/          ← そのままコピー可（技術スタック依存のみ）
│   ├── common-guidelines
│   ├── frontend-guidelines
│   ├── backend-guidelines
│   └── ...（11 Skills）
└── settings.json    ← PJ に合わせて調整（permission 等）

.agents/
├── skills/          ← make sync-skills で .claude/skills/ から同期
├── workflows/       ← make sync-agents で .claude/agents/ から変換
└── rules/           ← make sync-rules で .claude/rules/ から同期

CLAUDE.md            ← 新規 PJ で書き換え（唯一のカスタマイズポイント）
```

### 各レイヤーの PJ 依存度

| 対象 | PJ 依存度 | 流用方法 |
|---|---|---|
| `.claude/skills/` (11個) | **なし**（技術スタック依存のみ） | そのままコピー |
| `.claude/agents/` (15個) | **なし** | そのままコピー |
| `.agents/` | `.claude/` と同一 | `make sync`（skills/agents/rules）で追従 |
| `CLAUDE.md` | **PJ 固有** | 新規 PJ で書き換え |
| `ai-development-guide.md` | **なし** | そのままコピー |
| `Makefile`（sync 系） | **なし** | そのままコピー |
| `settings.json` | **低い** | permission を PJ に合わせて調整 |

## 新規 PJ 立ち上げ手順

```
1. .claude/ と .agents/ をコピー（または make sync で再生成）
2. CLAUDE.md を新規 PJ の内容で書き換え
   - プロダクト概要
   - Project Dashboard構成
   - 開発コマンド
   - 設計ドキュメントのパス
3. settings.json の permission を調整
4. make sync で .agents/ を同期
5. 開発開始
```

## Skills の拡張方針

新規 PJ で技術スタックが異なる場合:

- **スタックが同一**: Skills はそのまま使える。PJ 固有のルールは新しい Skill として追加する
- **一部が異なる**: 該当する Skill だけ差し替える（例: Rails → Go なら `backend-guidelines` のみ書き換え）
- **全く異なる**: Skills を全て書き換え。Agents とワークフローはそのまま使える

## 設計判断

### なぜ CLAUDE.md だけを PJ 固有にしたか

- Skills にドメイン知識を混ぜると、他 PJ で使えなくなる
- Agents にプロジェクト固有のパスやルールを書くと、再利用のたびに修正が必要になる
- CLAUDE.md が'このPJではこう動け'という唯一の接続点になることで、残りの全てが汎用のまま保てる

### Skills 重複（.claude/ ↔ .agents/）を許容する理由

- Claude Code は `.claude/skills/`・`.claude/rules/` を参照、Antigravity は `.agents/skills/`・`.agents/rules/` を参照する
- 同一セッション内で両方がロードされることはない（LLM のコンテキストへの影響なし）
- `make sync-skills`（rsync --delete）で `.claude/` を Source of Truth とした一方向同期を担保
- シンボリックリンクは Antigravity の制約で使えない可能性があるため、物理コピー + sync を採用

## 関連ファイル

- [AI との開発ガイド](../../ai-development-guide.md) — 運用手順
- [壁打ちエージェント設計方針](壁打ちエージェント設計方針.md) — エージェント群の設計思想
- [段階的AI駆動移行方針](段階的AI駆動移行方針.md) — Phase 1→2→3 の移行戦略
