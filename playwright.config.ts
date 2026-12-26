import { defineConfig } from '@playwright/test';

// Separate ports, so a run never touches a development server or its bookings.
const API_PORT = 4100;
const WEB_PORT = 3100;

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  use: { baseURL: `http://localhost:${WEB_PORT}`, channel: 'chrome', trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'npm start --prefix backend',
      url: `http://localhost:${API_PORT}/api/v1/resources`,
      env: { PORT: String(API_PORT) },
    },
    {
      command: `npm start -- -p ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}`,
      env: { API_BASE_URL: `http://localhost:${API_PORT}` },
    },
  ],
});
