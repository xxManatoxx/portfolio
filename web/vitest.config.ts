import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    dedupe: ['react', 'react-dom', '@tanstack/react-query'],
  },
  test: {
    browser: {
      provider: playwright({}),
    },
    projects: [
      {
        extends: true,
        resolve: {
          alias: {
            // next-intl (ESM) が next/navigation を拡張子なしで import するため、
            // vitest (Node ESM) で解決できない。明示的に .js 付きパスにエイリアスする
            'next/navigation': path.join(dirname, 'node_modules/next/navigation.js'),
            'next/headers': path.join(dirname, 'node_modules/next/headers.js'),
          },
        },
        test: {
          name: 'unit',
          globals: true,
          environment: 'jsdom',
          setupFiles: [path.join(dirname, 'src/test/setup.ts')],
          include: ['src/**/*.test.{ts,tsx}'],
          server: {
            deps: {
              // next-intl が ESM で next/navigation を拡張子なし import するため
              // Node ESM で解決できない。inline 化して vitest の alias を適用する
              inline: ['next-intl'],
            },
          },
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
