/**
 * Playwright globalTeardown
 *
 * Firebase Emulator のテストユーザーをクリア。
 * Rails DB のクリーンアップは各テスト環境の管理に委ねる。
 */
import { clearAllUsers } from './helpers/firebase-emulator';

async function globalTeardown() {
  await clearAllUsers();
}

export default globalTeardown;
