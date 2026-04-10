const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const TIMEOUT_MS = 10000;

// 認証トークン取得関数。アプリ側から setTokenProvider() で注入する。
let tokenProvider: (() => Promise<string | null>) | null = null;

export function setTokenProvider(provider: () => Promise<string | null>): void {
  tokenProvider = provider;
}

export const customFetch = async <T>(config: {
  url: string;
  method: string;
  params?: Record<string, string>;
  headers?: Record<string, string>;
  data?: unknown;
  signal?: AbortSignal;
}): Promise<T> => {
  const url = new URL(config.url, BASE_URL);

  if (config.params) {
    Object.entries(config.params).forEach(([key, value]) =>
      url.searchParams.append(key, value),
    );
  }

  // --- Request: 共通ヘッダー・認証 ---
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...config.headers,
  };
  if (tokenProvider) {
    const token = await tokenProvider();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  // --- Timeout ---
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const signal = config.signal
    ? AbortSignal.any([config.signal, controller.signal])
    : controller.signal;

  try {
    const response = await fetch(url, {
      method: config.method,
      headers,
      body: config.data ? JSON.stringify(config.data) : undefined,
      signal,
    });

    // --- Response: 共通エラー処理 ---
    if (!response.ok) {
      if (response.status === 401) {
        console.error("Unauthorized, redirecting to login...");
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
};

export default customFetch;
