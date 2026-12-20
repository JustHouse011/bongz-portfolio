import { defineConfig } from '@playwright/test';

export const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:5173';

export default defineConfig({
  testDir: './tests',
  // Intro tests share the physical GPU; sequential playback keeps timing representative.
  workers: 1,
  use: { baseURL },
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  reporter: 'list',
});

