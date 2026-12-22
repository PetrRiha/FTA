import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // Sends results only when QASE_MODE=testops and QASE_TESTOPS_API_TOKEN are set (see the CI workflow).
    ['playwright-qase-reporter', { testops: { project: 'FTA' } }],
  ],
  use: {
    baseURL: 'https://demo.playwright.dev',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'] } }],
});
