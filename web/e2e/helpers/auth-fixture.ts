/**
 * 認証付き E2E テスト用のフィクスチャ。
 * globalSetup で保存した認証情報を読み取り、
 * API リクエスト用のヘッダーを提供する。
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';


interface TestUser {
  email: string;
  password: string;
  firebaseUid: string;
  idToken: string;
  projectId: string;
}

let _testUser: TestUser | null = null;

export function getTestUser(): TestUser {
  if (_testUser) return _testUser;
  const path = resolve(__dirname, '../.auth/test-user.json');
  _testUser = JSON.parse(readFileSync(path, 'utf-8'));
  return _testUser!;
}

/** 有効な ID Token を取得（期限切れの場合は再ログイン） */
export async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = getTestUser();
  // Emulator のトークンは有効期限が検証されないため、保存済みトークンをそのまま使用
  // 必要に応じて再ログインする場合:
  // const { idToken } = await signIn(user.email, user.password);
  return {
    Authorization: `Bearer ${user.idToken}`,
    'X-Project-Id': user.projectId,
  };
}
