import { defineConfig } from 'vitest/config';

// Tests that need a real browser. Run them with "npm run test:browser".
export default defineConfig({
  test: { include: ['tests/browser/*.browser.ts'], globalSetup: 'tests/browser/server.ts', testTimeout: 15_000, hookTimeout: 30_000 },
});
