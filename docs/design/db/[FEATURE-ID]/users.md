# users

## 概要

Firebase Auth で認証されたアカウント情報。認証基盤との連携ポイントとなるテーブル。

## 設計判断・考慮ポイント

- Firebase Auth の UID をそのまま PK にせず、内部では UUID v7 を PK とした。理由は、将来の認証基盤変更時の影響範囲を最小限にするため、かつ連番 ID の API 露出による IDOR・情報漏洩リスクを排除するため。firebase_uid は UNIQUE 制約付きのルックアップキーとして保持する。
- `display_name` を users テーブルに持たせているが、これは Firebase Auth のプロフィール情報の同期用ではなく、アプリ内での初期表示名として利用する。Project Dashboard内での表示名は members.name が優先される。
- email に UNIQUE 制約を設けているのは、1メールアドレス=1アカウントのポリシーに基づく。Firebase Auth 側でも同様の制約が効くが、DB レベルでも二重に保証する。
- project_id を持たないのは、users が特定テナントに属さない認証レイヤーのエンティティであるため。テナントスコープは members を経由して実現する。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| id | uuid | NO | gen_v7 | PK |
| firebase_uid | varchar(128) | NO | | Firebase Auth の UID。一意制約 |
| email | varchar(255) | NO | | メールアドレス |
| display_name | varchar(100) | NO | | 表示名 |
| created_at | datetime | NO | | |
| updated_at | datetime | NO | | |

## インデックス

- `idx_users_firebase_uid` UNIQUE (firebase_uid) -- Firebase UID によるルックアップ（認証時に毎回使用）
- `idx_users_email` UNIQUE (email) -- メールアドレスの一意性保証

## リレーション

- members へ 1:N の関係（users.id -> members.user_id）
