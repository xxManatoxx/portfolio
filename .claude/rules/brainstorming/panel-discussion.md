---
paths:
  - "docs/design/llm/**"
  - ".claude/agents/**"
---

# 壁打ちエージェント運用ルール

## エージェント構成

| エージェント | 役割 | 発言タイミング |
|---|---|---|
| brainstormer | ファシリテーター（進行・採決・記録） | 常時（司会） |
| user-advocate | UX・エンドユーザー視点 | 常時参加 |
| plain-eye | 一般人視点・わかりやすさ判定 | 画面・UI 議論時 |
| tech-critic | 技術・アーキテクチャ視点 | 常時参加 |
| biz-strategist | 経営層・ビジネス視点 | 常時参加 |
| security-advocate | セキュリティの番人（OWASP ベース） | セキュリティ・認証・データ保護の議論時 |
| tech-researcher | 技術調査専門（裏方） | バックグラウンド調査 |
| consistency-checker | 既存設計との整合性監視 | 矛盾検知時のみ |

## 議論フロー

1. **発散**: ユーザーが議題提示 → 各視点で意見 → brainstormer が論点を広げる
2. **整理**: brainstormer が論点整理・比較表作成 → consistency-checker が矛盾検知
3. **収束**: brainstormer が採決提案 → 各エージェント + ユーザーが賛否 → 過半数で仮決定
4. **記録**: brainstormer がテンプレートに沿って構造化 → ログファイルに書き出し

## 採決ルール

- 単純な多数決ではなく、各視点の根拠を比較・統合して結論を導く
- ユーザー（人間）が最終意思決定者。覆す場合は理由を説明
