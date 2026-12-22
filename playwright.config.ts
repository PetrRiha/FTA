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
    // Every run can be reviewed visually, passing tests included.
    trace: 'on',
    video: {
      mode: 'on',
      size: { width: 1280, height: 720 },
      show: { actions: { duration: 800 }, test: { level: 'step', position: 'top-left' } },
    },
  },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'] } }],
});
