/**
 * Rails DB に E2E テスト用のシードデータを投入する。
 * docker compose exec 経由で Rails runner を実行する。
 */
import { execSync } from 'node:child_process';

interface SeedResult {
  user_id: string;
  project_id: string;
  email: string;
  firebase_uid: string;
}

export function seedDatabase(firebaseUid: string, email: string): SeedResult {
  const projectRoot = process.env.PROJECT_ROOT ?? `${__dirname}/../../../`;
  const composeProject = process.env.COMPOSE_PROJECT;

  // 隔離テスト環境（COMPOSE_PROJECT 指定時）はテスト用 compose を使用
  const composeCmd = composeProject
    ? `docker compose -f backend/docker-compose.test.yml -p ${composeProject}`
    : 'docker compose';

  const output = execSync(
    `${composeCmd} exec -T web bash -c 'E2E_FIREBASE_UID=${firebaseUid} E2E_USER_EMAIL=${email} rails runner db/seeds/e2e.rb'`,
    {
      cwd: projectRoot,
      encoding: 'utf-8',
      timeout: 30_000,
    },
  );

  // Rails runner の stdout から JSON を抽出（最後の行）
  const lines = output.trim().split('\n');
  const jsonLine = lines[lines.length - 1];
  return JSON.parse(jsonLine);
}
