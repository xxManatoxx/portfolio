import type { IdTokenResult,User, UserInfo, UserMetadata } from 'firebase/auth';

/**
 * Firebase User インターフェースを満たすモックユーザーを生成する。
 * テストやモックモードで型安全にダミーユーザーを扱うためのファクトリ。
 */
export function createMockUser(overrides: Partial<Pick<User, 'uid' | 'email' | 'displayName'>> = {}): User {
  const uid = overrides.uid ?? 'mock-user';
  const email = overrides.email ?? 'mock@example.com';
  const displayName = overrides.displayName ?? 'Mock User';

  const metadata: UserMetadata = {
    creationTime: new Date().toISOString(),
    lastSignInTime: new Date().toISOString(),
  };

  const providerInfo: UserInfo = {
    uid,
    email,
    displayName,
    phoneNumber: null,
    photoURL: null,
    providerId: 'firebase',
  };

  return {
    uid,
    email,
    displayName,
    emailVerified: true,
    isAnonymous: false,
    metadata,
    providerData: [providerInfo],
    refreshToken: 'mock-refresh-token',
    tenantId: null,
    phoneNumber: null,
    photoURL: null,
    providerId: 'firebase',
    getIdToken: async () => 'mock-token',
    getIdTokenResult: async () => ({
      token: 'mock-token',
      signInProvider: null,
      signInSecondFactor: null,
      expirationTime: new Date(Date.now() + 3600 * 1000).toISOString(),
      issuedAtTime: new Date().toISOString(),
      authTime: new Date().toISOString(),
      claims: {},
    }) as IdTokenResult,
    reload: async () => {},
    toJSON: () => ({ uid, email, displayName }),
    delete: async () => {},
  };
}
