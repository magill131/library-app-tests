import { defineConfig } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',
  // The hosted app sleeps when idle and some pages took over 10 seconds in manual testing.
  timeout: 360_000,
  expect: { timeout: 45_000 },
  // One worker: every test shares a single librarian account.
  workers: 1,
  fullyParallel: false,
  // No retries, so an intermittent failure stays visible.
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['./support/results-reporter.ts', { target: 'live' }],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://mango-glacier-0795fcd0f.6.azurestaticapps.net',
    browserName: 'chromium',
    channel: process.env.BROWSER_CHANNEL || undefined,
    viewport: { width: 1440, height: 900 },
    actionTimeout: 45_000,
    navigationTimeout: 90_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
