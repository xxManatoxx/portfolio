import '@testing-library/jest-dom/vitest';

import { afterAll,afterEach, beforeAll, vi } from 'vitest';

import { server } from '../mocks/node';

// next-intl (ESM) が next/navigation を拡張子なしで import するため、
// vitest の Node ESM 環境で解決できない。テスト環境用にモックする。
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  })),
  usePathname: vi.fn(() => '/'),
  useSearchParams: vi.fn(() => new URLSearchParams()),
  useParams: vi.fn(() => ({})),
  useSelectedLayoutSegment: vi.fn(() => null),
  useSelectedLayoutSegments: vi.fn(() => []),
  redirect: vi.fn(),
  permanentRedirect: vi.fn(),
  notFound: vi.fn(),
  ReadonlyURLSearchParams: URLSearchParams,
}));

// Setup MSW for tests
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
