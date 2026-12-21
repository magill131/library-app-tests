import { defineConfig } from '@playwright/test';
import liveConfig from './playwright.config';

// Runs the same tests against the practice app in app/. No real sign-in is needed.
process.env.LIBRARY_EMAIL = 'librarian@local.test';
process.env.LIBRARY_PASSWORD = 'local-only';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  ...liveConfig,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['./support/results-reporter.ts', { target: 'local' }],
  ],
  use: { ...liveConfig.use, baseURL },
  webServer: { command: 'node app/server.js', url: baseURL, reuseExistingServer: false },
});
