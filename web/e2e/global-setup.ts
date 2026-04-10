/**
 * Playwright globalSetup
 *
 * 1. Firebase Emulator にテストユーザーを作成
 * 2. Rails DB にシードデータを投入
 * 3. テスト用の認証情報をファイルに保存
 */
import { mkdirSync,writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { clearAllUsers,createUser } from './helpers/firebase-emulator';
import { seedDatabase } from './helpers/seed-database';

const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'password123';

async function globalSetup() {
  // 1. 既存ユーザーをクリア
  await clearAllUsers();

  // 2. テストユーザーを作成
  const { localId, idToken } = await createUser(TEST_EMAIL, TEST_PASSWORD);

  // 3. Rails DB にシードデータを投入
  const seedResult = seedDatabase(localId, TEST_EMAIL);

  // 4. 認証情報をファイルに保存（テストから参照）
  const authDir = resolve(__dirname, '.auth');
  mkdirSync(authDir, { recursive: true });
  writeFileSync(
    resolve(authDir, 'test-user.json'),
    JSON.stringify({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
      firebaseUid: localId,
      idToken,
      projectId: seedResult.project_id,
    }),
  );
}

export default globalSetup;
