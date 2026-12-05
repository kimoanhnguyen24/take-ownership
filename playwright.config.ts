import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    channel: 'chrome',
    headless: true,
  },
  webServer: [
    {
      command: 'uv run uvicorn backend.app.main:app --port 8000',
      url: 'http://127.0.0.1:8000/api/health',
      reuseExistingServer: false,
      env: {
        TAKE_OWNERSHIP_DB: 'e2e_test.db',
      },
    },
    {
      command: 'npm --workspace frontend run dev',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: false,
    },
  ],
});
