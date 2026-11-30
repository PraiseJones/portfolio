import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:4321', trace: 'off' },
  webServer: { command: 'npm run build && npm run preview -- --port 4321 --ignore-lock', port: 4321, reuseExistingServer: false, timeout: 180_000 },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { browserName: 'chromium', viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true } },
  ],
});
