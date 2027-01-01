import {expect, test} from '@playwright/test';
import type {Page} from '@playwright/test';
import * as fixture from '../../tests/fixtures/http.mjs';

async function callGateway(page: Page, method: string, args: unknown[] = []) {
  return page.evaluate(async ({method, args}) => {
    const modulePath = '/src/data/api-gateway.ts';
    const {HttpDashboardGateway} = await import(modulePath);
    const gateway = new HttpDashboardGateway();
    try {return {mode: gateway.mode, value: await gateway[method](...args), code: null};}
    catch (error) {return {mode: gateway.mode, value: null, code: (error as {code?: string}).code, message: (error as Error).message};}
  }, {method, args});
}
test.beforeEach(async ({page}) => {await page.goto('/projects'); await expect(page.locator('.project-card')).toHaveCount(2);});

test('WP-01: HTTP round-trip scan/runtime giữ số 0 và bigint dạng chuỗi', async ({page}) => {
  await page.route('**/api/v1/scans/*/comparison', route => route.fulfill({json: fixture.comparison}));
  await page.route(`**/api/v1/scans/${fixture.scan.id}`, route => route.fulfill({json: fixture.scan}));
  const scan = await callGateway(page, 'getScan', [fixture.scan.id]);
  expect(scan.code).toBeNull(); expect(scan.value.summary.coverage.http.positive).toBe(0);
  expect(scan.value.final_event_sequence).toBe('9007199254740993');
  const metrics = await callGateway(page, 'getComparison', [fixture.scan.id]);
  expect(metrics.value.runtime.runs[0].execution_duration_ms).toBe(0);
});
test('WP-01: health 503 giữ body chẩn đoán; queue 503 không giả empty', async ({page}) => {
  const health = structuredClone(fixture.health); health.status = 'unavailable';
  health.components.db.status = 'unavailable'; health.components.db.reason_code = 'DB_UNAVAILABLE';
  await page.route('**/api/v1/health', route => route.fulfill({status: 503, json: health}));
  await page.route('**/api/v1/queue?*', route => route.fulfill({status: 503, json: fixture.valid.error}));
  const result = await callGateway(page, 'getHealth');
  expect(result.code).toBeNull(); expect(result.value.components.db.reason_code).toBe('DB_UNAVAILABLE');
  const queue = await callGateway(page, 'getQueue');
  expect(queue.code).toBe('DB_UNAVAILABLE'); expect(queue.value).toBeNull(); expect(queue.mode).toBe('api');
});
test('WP-01: DTO sai coverage hoặc có field raw bị từ chối trước render', async ({page}) => {
  const malformed = structuredClone(fixture.scan); malformed.summary.coverage.http.positive = 99;
  await page.route(`**/api/v1/scans/${fixture.scan.id}`, route => route.fulfill({json: malformed}));
  expect((await callGateway(page, 'getScan', [fixture.scan.id])).code).toBe('INVALID_RESPONSE');
  await page.unroute(`**/api/v1/scans/${fixture.scan.id}`);
  await page.route(`**/api/v1/scans/${fixture.scan.id}`, route => route.fulfill({json: {...fixture.scan, raw_body: 'FAKE_SECRET_VALUE'}}));
  const result = await callGateway(page, 'getScan', [fixture.scan.id]);
  expect(result.code).toBe('INVALID_RESPONSE'); expect(result.message).not.toContain('FAKE_SECRET_VALUE');
});
test('WP-01: cursor event qua Gateway không bị ép sang number', async ({page}) => {
  let cursor: string | null = null;
  await page.route('**/api/v1/scans/*/events?*', route => {
    cursor = new URL(route.request().url()).searchParams.get('after_sequence'); return route.fulfill({json: fixture.events});
  });
  const result = await callGateway(page, 'getEvents', [fixture.scan.id, {after_sequence: '9007199254740992', limit: 1}]);
  expect(result.code).toBeNull(); expect(cursor).toBe('9007199254740992'); expect(result.value.next_after_sequence).toBe(fixture.event.sequence);
});
test('WP-01: evidence DTO không nhận path từ browser', async ({page}) => {
  let requests = 0;
  await page.route('**/api/v1/scans/*/evidence?*', route => {requests++; return route.fulfill({json: fixture.evidence});});
  expect((await callGateway(page, 'getEvidence', [fixture.scan.id])).value.items[0].verification_checked_at).toBe(fixture.instant);
  expect((await callGateway(page, 'getEvidence', [fixture.scan.id, {path: '../secret'}])).code).toBe('VALIDATION_ERROR');
  expect(requests).toBe(1);
});
test('WP-01: report wrapper khớp metadata và không nhận model demo từ API', async ({page}) => {
  await page.route(`**/api/v1/reports/${fixture.metadata.id}`, route => route.fulfill({json: fixture.metadata}));
  await page.route('**/api/v1/reports/*/download?format=json', route => route.fulfill({json: fixture.valid['report-wrapper']}));
  expect((await callGateway(page, 'getReport', [fixture.metadata.id])).code).toBeNull();
  await page.unroute('**/api/v1/reports/*/download?format=json');
  const wrong = structuredClone(fixture.valid['report-wrapper']); wrong.model.data_mode = 'demo';
  await page.route('**/api/v1/reports/*/download?format=json', route => route.fulfill({json: wrong}));
  expect((await callGateway(page, 'getReport', [fixture.metadata.id])).code).toBe('INVALID_RESPONSE');
});
test('WP-01: mất kết nối API không tự dùng demo', async ({page}) => {
  await page.route('**/api/v1/tools', route => route.abort('failed'));
  const result = await callGateway(page, 'listTools'); expect(result.code).toBe('API_UNAVAILABLE'); expect(result.mode).toBe('api');
});
test('WP-01: POST scan và replay giữ key/payload, đọc accepted DTO đầy đủ', async ({page}) => {
  const seen: {key: string | undefined; body: unknown}[] = [];
  await page.route(`**/api/v1/projects/${fixture.scan.project_id}/scans`, route => {
    seen.push({key: route.request().headers()['idempotency-key'], body: route.request().postDataJSON()});
    return route.fulfill({status: seen.length === 1 ? 202 : 200, json: {...fixture.valid['scan-accepted'], status: seen.length === 1 ? 'queued' : 'completed'}});
  });
  await page.route(`**/api/v1/scans/${fixture.scan.id}`, route => route.fulfill({json: fixture.scan}));
  const input = {...fixture.request, tool_parameters: {[fixture.tool.id]: {enabled: false, limit: 2}}};
  const args = [fixture.scan.project_id, input, fixture.uuid(10)];
  expect((await callGateway(page, 'createScan', args)).value.id).toBe(fixture.scan.id);
  expect((await callGateway(page, 'createScan', args)).value.id).toBe(fixture.scan.id);
  expect(seen).toEqual([{key: fixture.uuid(10), body: input}, {key: fixture.uuid(10), body: input}]);
});
