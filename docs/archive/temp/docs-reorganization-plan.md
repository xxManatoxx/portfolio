# docs/ 整理案

作成日: 2026-04-08

---

## 現状の問題

| # | 問題 | 該当 |
| --- | ------ | ------ |
| 1 | **docs/ 直下に散在ファイル** | 4ファイルがカテゴリなしで放置。役割が混在 |
| 2 | **壁打ちログが requirements/ に同居** | `requirements/logs/` に壁打ちログ 25 件。要件定義と議事録の境界が曖昧 |
| 3 | **壁打ちにサブフォルダが乱立** | AI環境構築・UIデザイン・エージェント設計等、フォルダ単位で 1〜2 件しかない |
| 4 | **壁打ちのライフサイクルが未定義** | 決定済みの資料が壁打ちフォルダに放置されている |
| 5 | **レビューログが壁打ちと別管理** | `reviews/` に分かれているが性質は同じ議論ログ |
| 6 | **design/llm/ の位置づけが不明確** | AI 環境方針 3 件が設計ドキュメントの中にある |
| 7 | **study/ が孤立** | 勉強会資料 1 件だけの独立ディレクトリ |
| 8 | **空ディレクトリ** | `backlog/対応予定/`, `backlog/対応済み/` が空 |
| 9 | **adr/ が空（README のみ）** | テンプレート定義のみで ADR 本体がない |

---

## 整理方針

- **'何の情報か'で分類**し、docs/ 直下は最大 7〜8 ディレクトリに収める
- **壁打ち・レビューを `discussions/` に統合**。サブフォルダは作らない
- **壁打ちにライフサイクルを定義**し、決定済み資料を放置しない
- **ADR 化済み・クローズした壁打ちは `archive/` に移動**
- **詳細設計の判断など重要な決定は ADR に昇格**させて `adr/` で管理

---

## 提案構成

```text
docs/
├── requirements/          # 要求・要件定義（変更なし）
│   └── [FEATURE-ID]/
│
├── design/                # 設計ドキュメント（変更なし）
│   ├── screens/
│   ├── db/
│   ├── details/
│   ├── components/
│   └── domain-glossary.md
│
├── adr/                   # 意思決定記録（discussions/ から昇格）
│   ├── README.md
│   └── _template.md
│
├── discussions/           # ★ 新設: 壁打ち・レビュー（フラット・サブフォルダなし）
│   ├── _template.md
│   └── 20260408_アーキテクチャ設計方針.md
│
├── guides/                # ★ 新設: 開発ガイド・方針ドキュメント
│   ├── ai-development-guide.md
│   ├── AI環境ポータビリティ方針.md
│   ├── 壁打ちエージェント設計方針.md
│   └── 段階的AI駆動移行方針.md
│
├── operations/            # 運用ドキュメント（変更なし）
│   └── runbook.md
│
├── backlog/               # バックログ（変更なし）
│   ├── README.md
│   └── 未整理/
│
└── archive/               # ★ 新設: ADR化済み・クローズ済みドキュメント
    ├── discussions/       # ADR化 or クローズした壁打ち・レビュー
    └── temp/              # 完了済みの一時ドキュメント
```

---

## 壁打ちのライフサイクル

各 `discussions/` ファイルは frontmatter で status を管理する。**open のまま放置しない**のがルール。

```markdown
---
status: open | resolved | archived
---
```

| status | 意味 | 次のアクション |
| ------ | ---- | -------------- |
| `open` | 議論中・未決定事項あり | 議論を続ける |
| `resolved` | 全決定事項が確定 | ADR 化 or そのまま archive へ |
| `archived` | クローズ済み | `archive/discussions/` へ移動 |

**ADR に昇格する判断基準**: 'この決定が将来変わったとき、新しい ADR を起票すべき重要な決定か？'

```text
discussions/（open）
      ↓ 決定確定
discussions/（resolved）
      ↓
  ┌─ 重要な設計判断 ──→ adr/ に起票 ──→ archive/discussions/ へ
  └─ それ以外 ────────→ archive/discussions/ へ
```

---

## 変更の詳細

### 1. `discussions/` 新設 — 壁打ち・レビューの統合

壁打ちとレビューを同一フォルダに統合する。サブフォルダは作らず、ファイル名で識別する。

**ファイル命名規則**: `YYYYMMDD_トピック.md`

| 移動元 | 移動先 | 備考 |
| ------ | ------ | ---- |
| `requirements/logs/設計レビュー/*.md` | `discussions/` | status を付与 |
| `requirements/logs/UIデザイン/*.md` | `discussions/` | status を付与 |
| `requirements/logs/要求要件/**/*.md` | `discussions/` | status を付与 |
| `requirements/logs/AI環境構築/*.md` | `discussions/` | status を付与 |
| `requirements/logs/エージェント設計/*.md` | `discussions/` | status を付与 |
| `requirements/logs/reviews/**/*.md` | `discussions/` | レビューも統合 |
| `requirements/logs/壁打ちテンプレート.md` | `discussions/_template.md` | |
| `study/*.md` | `discussions/` | status を付与 |

**理由**: レビューログも壁打ちも'議論の記録'という性質は同じ。分けることで管理コストが増えるだけで、統合しても検索性は変わらない。詳細設計の判断など重要な決定は ADR に昇格させることで情報の鮮度を保つ。

### 2. `guides/` 新設 — 開発ガイド・AI 方針の集約

| 移動元 | 移動先 |
| ------ | ------ |
| `docs/ai-development-guide.md` | `guides/ai-development-guide.md` |
| `design/llm/*.md` | `guides/` 直下 |

### 3. `archive/` 新設

| 移動元 | 移動先 |
| ------ | ------ |
| クローズした `discussions/*.md` | `archive/discussions/` |
| `docs/agents-directory-audit.md` | `archive/temp/` |
| `docs/claude-code-rules-audit.md` | `archive/temp/` |
| `docs/context-optimization-plan.md` | `archive/temp/` |
| `docs/context-usage-report.md` | `archive/temp/` |

### 4. ADR の活用

既存の壁打ちログから重要な決定を ADR として起票する。

**方針変更時のルール**:

- 古い ADR は変えない。ステータスを `Superseded by XXXX` に更新するだけ
- 新しい ADR を起票し、変更の Context（なぜ変えたか）を記載する

### 5. 空ディレクトリの整理

| 対象 | 対応 |
| ---- | ---- |
| `backlog/対応予定/` | `.gitkeep` 追加 |
| `backlog/対応済み/` | `.gitkeep` 追加 |
| `design/llm/` | guides/ 移動後に削除 |

---

## CLAUDE.md への反映

```diff
 ## 設計ドキュメント

 - 画面設計: `docs/design/screens/[FEATURE-ID]/`
 - DB 設計: `docs/design/db/[FEATURE-ID]/`
 - 詳細設計: `docs/design/details/[FEATURE-ID]/`
 - 要件定義: `docs/requirements/[FEATURE-ID]/`
+- 意思決定記録: `docs/adr/`
+- 壁打ち・レビューログ: `docs/discussions/`
+- 開発ガイド・AI 方針: `docs/guides/`
+- 運用: `docs/operations/`
```

---

## 実行手順

1. `docs/discussions/` を作成し、全壁打ち・レビューログを移動（status 付与）
2. `docs/guides/` を作成し、対象ファイルを移動
3. `docs/archive/discussions/` `docs/archive/temp/` を作成し、対象ファイルを移動
4. 空になった `design/llm/`, `study/`, `requirements/logs/` を削除
5. `backlog/対応予定/`, `backlog/対応済み/` に `.gitkeep` を追加
6. 既存の resolved な壁打ちから ADR を起票
7. CLAUDE.md を更新
8. docs/ 内のリンク切れを確認

---

## テンプレート一覧

| フォルダ | テンプレート | 主なセクション |
| -------- | ----------- | -------------- |
| `design/screens/` | [_template.md](design/screens/_template.md) | 概要 → ワイヤーフレーム → Activity Item定義 → 操作 → 状態パターン → 遷移 |
| `design/db/` | [_template.md](design/db/_template.md) | 概要 → 設計判断 → カラム定義 → インデックス → リレーション → 状態遷移 |
| `design/details/` | [_template.md](design/details/_template.md) | 概要 → 背景 → 設計方針 → 実装パターン → アンチパターン |
| `design/components/` | [_template.md](design/components/_template.md) | 概要 → 設計原則 → バリエーション |
| `requirements/` | [_template.md](requirements/_template.md) | トレーサビリティ → 機能要件 → データ定義 → 非機能要件 → スコープ外 |
| `adr/` | [_template.md](adr/_template.md) | メタ情報 → Context → 検討した選択肢 → Decision → Consequences |
| `discussions/` | [_template.md](discussions/_template.md) | 対象 → 決定事項サマリー → 議題一覧 → 議論ハイライト |
| `operations/` | [_template.md](operations/_template.md) | 概要 → 前提条件 → 手順 → ロールバック → エスカレーション |

---

## 判断が必要な点

- [ ] archive/temp/ の 4 ファイルは完了済みか？ → 完了済みなら削除でも可
- [ ] backlog/ のカンバン運用（未整理→対応予定→対応済み）は継続するか？
