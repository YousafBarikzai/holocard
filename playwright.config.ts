import { defineConfig } from '@playwright/test';

/* Tests the production build in dist, so run `npm run build` first.
   Set E2E_BASE_URL (with a trailing slash) to check a deployed site instead. */
const live = process.env.E2E_BASE_URL;
const baseURL = live ?? `http://localhost:4173${process.env.HC_BASE ?? '/holocard/'}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 412, height: 915 },
    hasTouch: true,
    isMobile: true,
    contextOptions: { reducedMotion: 'reduce' },
    permissions: ['clipboard-read', 'clipboard-write'],
    actionTimeout: 8_000,
    screenshot: 'only-on-failure'
  },
  webServer: live ? undefined : { command: 'npx vite preview --port 4173 --strictPort', url: baseURL, reuseExistingServer: !process.env.CI }
});
