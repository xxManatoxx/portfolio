---
name: claude-code-guidelines
description: Claude Code 設定（Rules/Skills/Agents/CLAUDE.md）の設計判断フローとアンチパターン。.claude/ 配下のファイルを作成・変更するときに参照する。
paths:
  - ".claude/**"
  - "CLAUDE.md"
---

# Claude Code 設定ガイドライン

`.agents/rules/`, `.agents/skills/`, `.agents/workflows/`, `CLAUDE.md` を作成・変更するときの判断基準。

---

## 1. CLAUDE.md vs Rules vs Skills の判断フロー

```
新しい知識・制約・ワークフローを追加したい
│
├─ 「常にコードを書くときに守らせたいルール」か？
│   │
│   ├─ YES → Rules (.agents/rules/)
│   │         └─ 特定のファイルパスに限定できるか？
│   │               ├─ YES → paths: で対象を限定する
│   │               └─ NO  → 広めの paths（web/src/**, backend/app/** 等）を設定
│   │                         ※ paths なしは原則避ける（コンテキスト節約）
│   │
│   └─ NO
│       │
│       ├─ 「複数ステップのワークフロー・手順型」か？
│       │   └─ YES → Skills (.agents/skills/) ワークフロー型
│       │             └─ ユーザーが /コマンド で明示的に呼ぶ → disable-model-invocation: true
│       │
│       ├─ 「詳細な判断フロー・実装リファレンス」か？
│       │   └─ YES → Skills (.agents/skills/) リファレンス型
│       │             └─ description マッチで自動呼び出しされる（true は不要）
│       │             ※ description は常にコンテキストを消費するため簡潔に保つ
│       │
│       └─ プロジェクト全体の概要・最重要方針 → CLAUDE.md
│           └─ ただし CLAUDE.md は簡潔に。詳細は Rules/Skills に委譲する
```

---

## 2. Rules 設計の判断基準

### paths の設定

| 対象 | paths 設定例 |
|---|---|
| FE 実装全体 | `web/src/**` |
| BE 実装全体 | `backend/app/**` |
| FE+BE テスト | `web/**/*.test.{ts,tsx}`, `backend/spec/**` |
| Storybook | `web/**/*.stories.tsx` |
| API 契約 | `packages/api-contract/**` |
| インフラ | `infra/**` |
| Claude Code 設定 | `.claude/**`, `CLAUDE.md` |

### Rules ファイルの内容として適切なもの

- 「〜してはいけない」「〜を使う」という宣言的な制約
- レイヤー責務の境界（Controller では save! 禁止 等）
- プロジェクト固有の設計判断（UUID v7、テナントスコープ等）
- セキュリティの最低ライン

### Rules に書かないもの

- 詳細なコード例（→ Skills に書く）
- 判断フロー・Q&A 形式の意思決定（→ Skills に書く）
- プロジェクト全体のアーキテクチャ概要（→ CLAUDE.md に書く）

---

## 3. Skills 設計の判断基準

### Skills として適切なもの

- `/impl`, `/code-review`, `/spec-impl` 等のワークフロー（手順型）
- 実装時の詳細判断フロー（Q&A 形式、コード例付き）
- 複数のステップを伴う作業の自動化
- 詳細なリファレンス資料（コード例・実装パターン）

### Skills に書かないもの

- 制約・Do/Don't の宣言（→ Rules に書く）
- 常に自動適用すべきルール（→ Rules に書く）

### disable-model-invocation の使い方

| 設定 | 動作 | 用途 |
|---|---|---|
| `true` | `/コマンド` でのみ呼び出せる | ワークフロー型（impl, code-review 等） |
| 省略（デフォルト） | description がセッション開始時から常にコンテキストに含まれ、マッチ時に本文が読み込まれる | リファレンス型（backend-guidelines 等） |

**注意**: デフォルト状態では description が常にコンテキストを消費する。スキル数が増えると各 description が自動短縮され、自動呼び出し精度が落ちる。スキルは必要なものだけに絞る。

---

## 4. Agents 設計の判断基準

### Agents として適切なもの

- 独立したタスクを自律的に完了させるサブエージェント
- 壁打ち・レビュー・調査を専門に担うロール
- 複数の視点から議論させたい場合のパネルディスカッション参加者

### Agents に書かないもの

- 手順（→ Skills に書く）
- 制約（→ Rules に書く）
- プロジェクト固有の実装規約（→ Rules/Skills に書く）

---

## 5. アンチパターン（避けるべきこと）

### Skills 肥大化

**問題**: 制約・Do/Don't を Skills に書く  
**症状**: Skill の description が「〜規約」「〜ガイドライン」で、内容が宣言的なルールの羅列  
**対処**: Rules に移行し、適切な paths を設定する

### CLAUDE.md 肥大化

**問題**: 詳細なルールを全て CLAUDE.md に書く  
**症状**: CLAUDE.md が 100 行を超え、ファイルパス固有の規約が混在  
**対処**: ファイルパスで分離できるルールは `.agents/rules/` に切り出す

### paths なしの乱用

**問題**: Rules に `paths:` を設定せず全ファイルに適用する  
**症状**: `paths:` なしのルールはすべてのファイルを**読む**ときに無条件でトリガーされ、不要なコンテキストを消費する  
**対処**: 少なくとも `web/src/**` や `backend/app/**` 程度には絞る

### 重複定義

**問題**: 同じ内容が CLAUDE.md・Rules・Skills の複数箇所に存在する  
**症状**: 更新時に1箇所直しても他が古いまま残る  
**対処**: Single Source of Truth を決め、他は「〜を参照」と書く

### PJ 固有方針を Agents/Skills に埋め込む

**問題**: プロジェクト固有の方針（ドメイン用語・設計判断）を Agent の prompt や Skill に直接書く  
**症状**: CLAUDE.md と矛盾したり、更新漏れが発生する  
**対処**: PJ 固有方針は CLAUDE.md または Rules に集約し、Agents/Skills から参照する

---

## 6. ハルシネーション防止：仕様の事前確認

Claude Code の設定仕様（frontmatter のフィールド名・動作）はハルシネーションが起きやすい領域。以下の場面では**必ず公式ドキュメントを確認してから**記述すること。

- frontmatter に新しいフィールドを書くとき（例: `globs:` ではなく `paths:` が正しい）
- Skill / Rules / Agents の動作を断言するとき
- 「〜の場合は〜になる」という仕様を説明・記述するとき

> 過去に `globs:` という存在しないフィールドが使われた事例がある。記憶に頼らず公式を確認する。

---

## 7. 追加・変更時の必須手順

### 追加前：既存との重複確認

新しい Rules / Skills を追加する前に、必ず以下を確認する。

```
追加したいものが決まった
│
├─ 1. .agents/rules/ 以下の全ファイルを確認する
│      → 同じ制約・規約が既に書かれていないか？
│
├─ 2. .agents/skills/ 以下の全 SKILL.md を確認する
│      → 同じ判断フロー・ワークフローが既に存在しないか？
│
└─ 重複・類似がある場合
       ├─ 内容が同一 → 追加しない。既存ファイルを参照するよう案内する
       ├─ 部分的に重複 → 重複部分を既存ファイルに統合し、新ファイルから参照する
       └─ 類似だが別概念 → 追加してよい。ただし差分を明確にコメントする
```

### Rules ファイルの配置：common.md か PJ 固有か

`.agents/rules/` の各サブディレクトリには `common.md`（ポータブル）と PJ 固有ファイルを並置する規約を採用している。新しいルールを書く前に以下で判断する。

```
このルールを他のプロジェクトにそのまま持っていけるか？
│
├─ YES（技術スタックさえ同じなら通用する）→ common.md に追記
│   例: Server Components をデフォルトにする
│       getByRole を優先する
│       Terraform は CI 経由のみ apply
│
└─ NO（このプロジェクト固有の値・設計判断を含む）→ PJ 固有ファイルに追記
    例: @portfolio/api-contract からインポートする
        asia-northeast1 リージョンに統一
        project_id を全テーブルに持たせる
```

**判断に迷ったら**: 固有の名称（パッケージ名・リソース名・ドメイン用語）が含まれていれば PJ 固有。含まれていなければ common。

**ポータブルファイルの取り出し**: `find .claude/rules -name "common.md"` で全 common.md を一覧できる。

### 追加後：コンテキスト汚染チェック

追加・変更後は対象ファイルの全体を見直し、以下の観点でリファクタリングを検討する。

| 症状 | 対処 |
|---|---|
| ファイルが肥大化している（Rules: 目安 80 行超 / Skills: 500 行超） | 責務ごとにファイルを分割する |
| 同じルールが複数箇所に記述されている | Single Source of Truth に集約し、他は削除 |
| paths の対象が広すぎる（全 `.rb` や全 `.ts` など） | より具体的なパスに絞れるか検討する |
| 実装詳細・コード例が Rules に混入している | Skills に移動する |
| 制約・Do/Don't が Skills に混入している | Rules に移動する |

---

## 7. 設定変更時のチェックリスト

- [ ] Rules/Skills/CLAUDE.md のどれに書くべきか判断フローを確認した
- [ ] Rules の場合、適切な `paths:` を設定した（paths なしは正当な理由がある場合のみ）
- [ ] 既存の Rules/Skills/CLAUDE.md との重複がないか確認した
- [ ] Skills の場合、`description` が自動呼び出し判定に適した説明になっているか確認した
- [ ] Skills の場合、SKILL.md が 500 行以下か確認した（超える場合はサポートファイルに分離）
- [ ] CLAUDE.md の Skills/Rules テーブルを最新化した（新規追加・削除時）
