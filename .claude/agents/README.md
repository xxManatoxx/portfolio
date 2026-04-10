# Agents

本ディレクトリには、Claude Code のカスタムエージェント定義を配置しています。
各 `.md` ファイルが1つのエージェントに対応します。

## エージェント一覧

### 設計エージェント

要件定義から設計ドキュメントを生成するエージェント群。上流から下流へ順に使用する。

| エージェント | 概要 |
|---|---|
| [designer-overview](designer-overview.md) | 画面一覧・遷移設計。要件定義から画面の全体像を設計する |
| [designer-screen](designer-screen.md) | 画面詳細設計。画面ごとのActivity Item定義・ワイヤーフレームを設計する |
| [designer-db](designer-db.md) | DB設計。画面Activity Item定義と要件定義からテーブル設計を導出する |
| [designer-api](designer-api.md) | API設計。画面Activity Item定義とDB設計からZodスキーマ・パス定義を生成する |

### 実装・レビューエージェント

| エージェント | 概要 |
|---|---|
| [implementer](implementer.md) | FE/BE/Infra 実装。Skills に準拠したコードを生成する |
| [reviewer](reviewer.md) | FE/BE レビュー。Skills に照らしてコードを検証する |

### セキュリティスペシャリスト

| エージェント | 概要 |
|---|---|
| [security-advocate](security-advocate.md) | セキュリティスペシャリスト。OWASP Top 10 ベースの脅威分析・認証認可・データ保護。壁打ち参加者としてもセキュリティレビュアーとしても動作する |

### AI環境アドバイザー

| エージェント | 概要 |
|---|---|
| [claude-code-advisor](claude-code-advisor.md) | Claude Code活用スペシャリスト。AI活用アンチパターンの検知・警告とベストプラクティス提案 |

### 壁打ちエージェント

設計・要件のブレインストーミングを行うパネルディスカッション形式のエージェント群。
詳細な設計方針は [壁打ちエージェント設計方針](../../docs/design/llm/壁打ちエージェント設計方針.md) を参照。

| エージェント | 役割 | 参加形式 |
|---|---|---|
| [brainstormer](brainstormer.md) | ファシリテーター。進行管理・採決・ログ記録 | 司会 |
| [user-advocate](user-advocate.md) | UX・エンドユーザー視点で議論 | 常時参加 |
| [plain-eye](plain-eye.md) | システムに疎い一般人視点。わかりやすさを素朴に判断 | 画面・UIの議論時 |
| [tech-critic](tech-critic.md) | 技術・アーキテクチャ視点で議論 | 常時参加 |
| [biz-strategist](biz-strategist.md) | 経営層・ビジネス視点で議論 | 常時参加 |
| [infra-expert](infra-expert.md) | インフラ設計・技術選定。クラウド横断の比較、コスト試算、セキュリティ | インフラ・デプロイ・非機能要件の議論時 |
| [ops-advocate](ops-advocate.md) | 運用保守の代弁者。障害対応・監視・ログ設計・ロールバック・運用負荷 | インフラ・デプロイ・非機能要件の議論時 |
| [tech-researcher](tech-researcher.md) | 技術調査専門の裏方 | バックグラウンド |
| [consistency-checker](consistency-checker.md) | 既存設計・過去の決定との整合性監視 | 矛盾検知時のみ |

※ [security-advocate](security-advocate.md) は壁打ちモードでもパネルに参加する（セキュリティ・認証・データ保護の議論時）
