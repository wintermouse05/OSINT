import {fileURLToPath} from 'node:url';
import {defineConfig} from '@playwright/test';

// Cho phép test dùng cổng riêng mà không dừng dashboard người vận hành đang mở.
const port = Number(process.env.OSINT_E2E_PORT ?? 8080);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('OSINT_E2E_PORT phải là số nguyên từ 1024 đến 65535.');
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests', timeout: 40_000, expect: {timeout: 18_000}, workers: 1,
  reporter: [['list']], outputDir: './test-results',
  use: {baseURL, viewport: {width: 1440, height: 1000},
    browserName: 'chromium', channel: 'chrome', trace: 'retain-on-failure', screenshot: 'only-on-failure'},
  webServer: {command: `node node_modules/vite/bin/vite.js --config vite.config.ts --port ${port}`,
    cwd: fileURLToPath(new URL('.', import.meta.url)), url: baseURL, reuseExistingServer: false, timeout: 30_000},
});
