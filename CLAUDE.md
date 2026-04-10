# CLAUDE.md

## プロジェクト概要

**[Product Name]（[プロジェクト名]）** — '予定を入れておけば月末に残るValueがわかって便利'をコンセプトにしたProject Resource Managementアプリ。

技術スタック・ディレクトリ構成・開発コマンドは [README.md](README.md) を参照。

### 核心方針

- **'マイナスにならないResource Management運用'** がコア・ポリシー
- **Status Projectionは安全側に倒す**（過少見積もり > 過大見積もり）
- **手取りベース**で収支を管理する
- **Transaction DateとEffective Date（effective_date）を分離**する（発生主義 + 現金主義の併用）

### プロダクトコンセプト

**'生活のProject Dashboard'** — Resource Management簿ではなく、暮らしのお金を気軽に書き留めるProject Dashboard。Item（収支）を書き込み、Label（色付き付箋）で分類し、Status Projection（月末の残り）がひと目でわかる。専門用語を使わず、Project Dashboardを開く感覚で誰でも使える。

### ターゲットユーザー

主婦（パート勤務）、大学生、同棲カップル、シェアハウス、Individual Resource Plan Allocation管理など、会計用語に馴染みのない一般ユーザー。

### 競合・参考サービス

マネーフォワード ME、Zaim、マネーツリー、OsidOri（共有Resource Management簿）

## 設計ドキュメント

- 画面設計: `docs/design/screens/[FEATURE-ID]/`
- DB 設計: `docs/design/db/[FEATURE-ID]/`
- 詳細設計: `docs/design/details/[FEATURE-ID]/`
- 要件定義: `docs/requirements/[FEATURE-ID]/`
- 意思決定記録: `docs/adr/`
- 壁打ち・レビューログ: `docs/discussions/`
- 開発ガイド・AI 方針: `docs/guides/`
- 運用: `docs/operations/`

## API 定義のルール

Zod スキーマが Single Source of Truth。変更時は必ず `make api-gen` を実行する。

```
packages/api-contract/schemas/*.ts  →  openapi.json  →  generated/ (型・フック・MSW)
```

## ルール

- 日本語で対話・ドキュメント作成する
- 実装時は設計ドキュメントを先に確認する
- 最終判断は人間が行う
- 依存追加・API 破壊的変更・ビルド設定の恒久変更は事前確認する

## SubAgent の活用

コードレビュー・実装・リファクタリングは、対象領域に応じた専用 SubAgent（`reviewer-backend`, `reviewer-frontend`, `implementer`, `refactorer`）への委譲を優先する。
SubAgent は別コンテキストで Rules/Skills を照合するため、メインコンテキストで直接処理するより検証精度が高い。

## コード変更後の検証（必須）

実装・リファクタリング・改修・バグ修正など、**コードを変更した場合は必ず Lint + テストを実行し、すべてパスしてから完了報告する**。エラーがあればその場で修正し、再実行してパスを確認する。

### LLM 用の隔離テスト環境

`backend/` 配下に隔離テスト環境（`docker-compose.test.yml`）がある。開発用コンテナ（トップレベル `docker compose`）とポートが被らないため、**人間の開発環境を壊さずにテストを実行できる**。

```bash
cd backend
make up       # 初回 or コンテナ停止時のみ。起動済みなら不要
make test     # RSpec（BE テスト）
make lint     # RuboCop（BE Lint）
make e2e      # Playwright E2E（実 API 接続テスト）
make down     # 作業完了後に停止（任意）
```

| 対象 | Lint | テスト |
|------|------|--------|
| FE (`web/`) | `cd web && npm run lint` | `cd web && npm run test` |
| BE (`backend/`) | `cd backend && make lint` | `cd backend && make test` |

- 変更が FE のみなら FE だけ、BE のみなら BE だけでよい。両方変更した場合は両方実行する
- Lint の autofix（`npm run lint -- --fix` / `cd backend && make lint fix=1`）は積極的に活用してよい
- BE の隔離環境が未起動の場合は `cd backend && make up` で起動する

## コンテキスト管理

- 長いセッションでは `/compact` を活用し、ルール遵守精度を維持する
- `/context` でルールの読み込み状態を確認できる
