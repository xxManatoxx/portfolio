import '../src/app/globals.css';

import type { Preview } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initialize, mswLoader } from 'msw-storybook-addon';
import { NextIntlClientProvider } from 'next-intl';
import React from 'react';

import jaCommon from '../messages/ja/common.json';
import jaDashboard from '../messages/ja/dashboard.json';
import jaItems from '../messages/ja/resource-entries.json';
import jaSettings from '../messages/ja/settings.json';

// MSW Service Worker の初期化
initialize();

const messages = { ...jaCommon, ...jaDashboard, ...jaItems, ...jaSettings };

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'todo',
    },
  },
  loaders: [mswLoader],
  decorators: [
    (Story) => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      return (
        <NextIntlClientProvider locale="ja" messages={messages}>
          <QueryClientProvider client={queryClient}>
            <Story />
          </QueryClientProvider>
        </NextIntlClientProvider>
      );
    },
  ],
};

export default preview;
