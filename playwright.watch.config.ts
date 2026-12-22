import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Runs the tests one by one in a visible, slowed-down browser: npm run test:watch
export default defineConfig({
  ...base,
  workers: 1,
  use: { ...base.use, headless: false, launchOptions: { slowMo: 1000 } },
});
