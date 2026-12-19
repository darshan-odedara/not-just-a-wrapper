import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:4321', channel: 'chrome' },
  webServer: { command: 'npm run dev -- --host localhost', url: 'http://localhost:4321', env: { ASTRO_TELEMETRY_DISABLED: '1' }, reuseExistingServer: true }
});
