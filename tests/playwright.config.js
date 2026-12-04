const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: '.',
  testMatch: '*.spec.js',
  timeout: 120000,
  retries: 0,
  reporter: [['list']],
  use: { browserName: 'chromium', viewport: { width: 1000, height: 800 } },
});
