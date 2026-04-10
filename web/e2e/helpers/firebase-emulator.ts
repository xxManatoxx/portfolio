/**
 * Firebase Auth Emulator の REST API ヘルパー。
 * Playwright の globalSetup / テストから使用する。
 */

const EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_URL ?? 'http://localhost:9099';
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID ?? 'demo-portfolio';
const API_KEY = 'fake-api-key';

interface SignUpResponse {
  localId: string;
  email: string;
  idToken: string;
  refreshToken: string;
}

/** エミュレータにユーザーを作成し、ID Token を返す */
export async function createUser(
  email: string,
  password: string,
): Promise<SignUpResponse> {
  const res = await fetch(
    `${EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  if (!res.ok) {
    throw new Error(`Failed to create user: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

/** エミュレータにログインして ID Token を返す */
export async function signIn(
  email: string,
  password: string,
): Promise<SignUpResponse> {
  const res = await fetch(
    `${EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  if (!res.ok) {
    throw new Error(`Failed to sign in: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

/** エミュレータの全ユーザーを削除 */
export async function clearAllUsers(): Promise<void> {
  await fetch(
    `${EMULATOR_HOST}/emulator/v1/projects/${PROJECT_ID}/accounts`,
    { method: 'DELETE' },
  );
}
