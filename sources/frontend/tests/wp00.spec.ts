import {readFile} from 'node:fs/promises';
import {expect, test} from '@playwright/test';
import type {Page} from '@playwright/test';
import type {Coverage, Scan} from '../src/data/types';

const storageKey = 'osint-lab:dashboard:v1';

async function openFixture(page: Page, profile: string, edit?: (scan: Scan) => void): Promise<Scan> {
  await page.goto('/projects');
  await expect(page.locator('.project-card')).toHaveCount(2);
  const scan = await page.evaluate(({key, profile}) => {
    const state = JSON.parse(localStorage.getItem(key)!);
    return state.scans.find((item: {profile: string}) => item.profile === profile).view;
  }, {key: storageKey, profile}) as Scan;
  if (edit) {
    edit(scan);
    await page.evaluate(({key, view}) => {
      const state = JSON.parse(localStorage.getItem(key)!);
      state.scans.find((item: {view: Scan}) => item.view.id === view.id).view = view;
      localStorage.setItem(key, JSON.stringify(state));
    }, {key: storageKey, view: scan});
  }
  await page.goto(`/scans/${scan.id}`);
  await expect(page.getByRole('heading', {name: 'Tiến trình Pipeline'})).toBeVisible();
  return scan;
}

test('AC-17: hai collector lỗi khiến merge skipped; diagnostic giữ lỗi và không tạo asset', async ({page}) => {
  const scan = await openFixture(page, 'failed');
  await expect(page.locator('[data-step-id="merge"] .status-skipped')).toBeVisible();
  await expect(page.locator('[data-step-id="merge"]')).toContainText('NO_SUCCESSFUL_COLLECTOR');
  await expect(page.locator('.panel-heading').filter({hasText: 'Tiến trình Pipeline'})).toContainText('3 / 3');
  await page.setViewportSize({width: 390, height: 844});
  await expect(page.locator('[data-step-id="merge"] .status-skipped')).toBeVisible();
  await expect.poll(() => page.locator('.sidebar').evaluate(element => element.getBoundingClientRect().right)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({path: '../data/platform/verification/WP00/scan-failed-mobile.png', fullPage: true});
  await page.setViewportSize({width: 1440, height: 1000});
  await page.goto(`/scans/${scan.id}/reports`);
  await expect(page.getByRole('button', {name: 'Tạo báo cáo', exact: true})).toBeEnabled();
  await page.getByRole('button', {name: 'Tạo báo cáo', exact: true}).click();
  await expect(page.locator('.report-kind')).toContainText('diagnostic');
  await expect(page.locator('.report-steps .status-failed')).toHaveCount(2);
  await expect(page.locator('.report-steps')).toContainText('NO_SUCCESSFUL_COLLECTOR');
  const jsonEvent = page.waitForEvent('download');
  await page.getByRole('button', {name: 'JSON', exact: true}).click();
  const json = JSON.parse(await readFile((await (await jsonEvent).path())!, 'utf8'));
  expect(json.model.report_kind).toBe('diagnostic');
  expect(json.model.assets).toEqual([]);
  expect(json.model.scan.status).toBe('failed');
  expect(json.model.scan.tool_runs.every((run: {status: string; error_code: string | null}) => run.status === 'failed' && run.error_code !== null)).toBe(true);
  const htmlEvent = page.waitForEvent('download');
  await page.getByRole('button', {name: 'HTML', exact: true}).click();
  const html = await readFile((await (await htmlEvent).path())!, 'utf8');
  expect(html).toContain('Báo cáo chẩn đoán');
  expect(html).toContain('NO_SUCCESSFUL_COLLECTOR');
  expect(html).toContain(json.snapshot_sha256);
  expect(html).not.toMatch(/<script|<iframe/);
  await page.reload();
  await expect(page.locator('.report-kind')).toContainText('diagnostic');
});

test('AC-17: step đã succeeded giữ nguyên khi bước sau thất bại', async ({page}) => {
  await openFixture(page, 'both', scan => {
    scan.status = 'partial';
    const runId = crypto.randomUUID();
    scan.tool_runs.push({id: runId, step_id: 'dns', tool_id: 'dns', status: 'failed', plugin_version: '1.0.0', duration_ms: null,
      execution_duration_ms: null, distinct: 0, error_code: 'DNS_RUN_FAILED', complete: false, rejected: {}});
    scan.steps!.push({step_id: 'dns', kind: 'plugin', tool_run_id: runId, status: 'failed',
      reason_code: 'DNS_RUN_FAILED', started_at: null, finished_at: null, duration_ms: null});
  });
  await expect(page.locator('[data-step-id="merge"] .status-succeeded')).toBeVisible();
  await expect(page.locator('[data-step-id="dns"] .status-failed')).toBeVisible();
});

test('AC-17: dữ liệu cũ thiếu trạng thái merge không được suy thành công', async ({page}) => {
  await openFixture(page, 'both', scan => {delete scan.steps; delete scan.summary.coverage; delete scan.view_schema_version;});
  await expect(page.locator('[data-step-id="merge"]')).toContainText('Chưa xác định');
  await expect(page.locator('[data-step-id="merge"] .status-succeeded')).toHaveCount(0);
  await expect(page.locator('.panel-heading').filter({hasText: 'Tiến trình Pipeline'})).toContainText('2 / 3');
  await expect(page.locator('.stat-card').filter({hasText: 'HTTP responded'})).toContainText('Thiếu dữ liệu coverage');
});

const cases: {name: string; coverage: Coverage; value: string; detail: string}[] = [
  {name: 'đã đo nhưng không có response', coverage: {status: 'completed', eligible: 5, checked: 5, blocked: 0, positive: 0, reason_code: null}, value: '0', detail: 'Đã kiểm tra 5 / 5'},
  {name: 'chưa yêu cầu', coverage: {status: 'not_requested', eligible: 0, checked: 0, blocked: 0, positive: null, reason_code: null}, value: '—', detail: 'Chưa yêu cầu'},
  {name: 'đích bị chặn trước probe', coverage: {status: 'skipped', eligible: 5, checked: 0, blocked: 5, positive: null, reason_code: 'SCOPE_BLOCKED'}, value: '—', detail: 'Bị chặn 5'},
  {name: 'chỉ đo một phần', coverage: {status: 'partial', eligible: 5, checked: 2, blocked: 1, positive: 0, reason_code: 'UPSTREAM_INCOMPLETE'}, value: '0', detail: 'Đã kiểm tra 2 / 5'},
];
for (const scenario of cases) {
  test(`AC-18: coverage ${scenario.name}`, async ({page}) => {
    await openFixture(page, 'both', scan => {
      scan.summary.coverage!.dns = {status: 'completed', eligible: 5, checked: 5, blocked: 0, positive: 0, reason_code: null};
      scan.summary.coverage!.http = scenario.coverage;
    });
    const http = page.locator('.stat-card').filter({hasText: 'HTTP responded'});
    await expect(http.locator('.stat-value')).toHaveText(scenario.value);
    await expect(http).toContainText(scenario.detail);
    if (scenario.coverage.reason_code) await expect(http).toContainText(scenario.coverage.reason_code);
    await expect(page.locator('.stat-card').filter({hasText: 'DNS checked'}).locator('.stat-value')).toHaveText('5');
  });
}

test('AC-23: hủy queued trước collection có diagnostic; active vẫn chặn báo cáo', async ({page}) => {
  const scan = await openFixture(page, 'both');
  // Chỉ cố định Date để giữ queued; timer của React Query vẫn được hoạt động.
  const frozen = new Date();
  await page.clock.setFixedTime(frozen);
  await page.goto(`/projects/${scan.project_id}/scans/new`);
  await page.getByRole('checkbox', {name: /Tôi đã đọc Scope/}).check();
  await page.getByRole('button', {name: 'Chạy scan demo', exact: true}).click();
  await expect(page).toHaveURL(/\/scans\/[a-f0-9-]+$/);
  const scanUrl = page.url();
  await page.locator('.scan-tabs').getByRole('link', {name: 'Báo cáo'}).click();
  await expect(page.getByRole('button', {name: 'Tạo báo cáo', exact: true})).toBeDisabled();
  await page.getByRole('button', {name: 'Hủy scan', exact: true}).click();
  await page.getByRole('button', {name: 'Xác nhận hủy scan'}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.scan-status-strip .status-cancelling')).toBeVisible();
  await page.clock.setFixedTime(new Date(frozen.getTime() + 3000));
  await expect(page.locator('.scan-status-strip .status-cancelled')).toBeVisible();
  await page.getByRole('button', {name: 'Tạo báo cáo', exact: true}).click();
  await expect(page.locator('.report-kind')).toContainText('diagnostic');
  await expect(page.locator('.report-paper')).toContainText('Chưa thực thi công cụ');
  await expect(page.locator('.report-steps .status-succeeded')).toHaveCount(0);
  await expect(page.locator('.report-steps')).toContainText('CANCELLED_BEFORE_START');
  await page.goto(scanUrl);
  await expect(page.locator('[data-step-id="merge"] .status-cancelled')).toBeVisible();
});
