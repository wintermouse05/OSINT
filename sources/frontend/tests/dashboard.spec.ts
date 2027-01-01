import {readFile} from 'node:fs/promises';
import {expect, test} from '@playwright/test';
import type {Page} from '@playwright/test';

async function openPrimary(page: Page): Promise<void> {
  await page.goto('/projects');
  await page.getByRole('link', {name: /Khảo sát bề mặt tấn công/}).click();
  await expect(page.getByRole('heading', {name: 'Khảo sát bề mặt tấn công', exact: true})).toBeVisible();
}
async function openLatestScan(page: Page): Promise<void> {
  await openPrimary(page);
  await page.locator('.scan-id').first().click();
  await expect(page.locator('.scan-status-strip .status-completed')).toBeVisible();
}
async function startScan(page: Page): Promise<void> {
  await openPrimary(page);
  await page.getByRole('link', {name: 'Chạy scan', exact: true}).click();
  await page.getByRole('checkbox', {name: /Tôi đã đọc Scope/}).check();
  await page.getByRole('button', {name: 'Chạy scan demo', exact: true}).click();
  await expect(page).toHaveURL(/\/scans\/[a-f0-9-]+$/);
}

test('workspace desktop tải đúng dữ liệu, không lỗi JavaScript', async ({page}) => {
  const failures: string[] = []; page.on('pageerror', error => failures.push(error.message));
  await page.goto('/projects');
  await expect(page.getByRole('heading', {name: 'Không gian điều tra'})).toBeVisible();
  await expect(page.locator('.project-card')).toHaveCount(2);
  await expect(page.locator('.overlap-donut strong')).toHaveText('50%');
  await expect(page.locator('.demo-banner')).toContainText('Dữ liệu giả lập');
  await page.screenshot({path: '/tmp/osint-dashboard-desktop.png', fullPage: true});
  expect(failures).toEqual([]);
});

test('assets lọc, phân trang, sort, provenance và deep link sau reload', async ({page}) => {
  await openLatestScan(page);
  await page.locator('.scan-tabs').getByRole('link', {name: /Assets/}).click();
  await page.getByRole('combobox', {name: 'Số asset mỗi trang'}).selectOption('2');
  await expect(page.locator('.pagination')).toContainText('1–2 / 4');
  await page.getByRole('button', {name: 'Trang sau'}).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator('.pagination')).toContainText('3–4 / 4');
  await page.getByRole('textbox', {name: 'Tìm hostname'}).fill('api.');
  await expect(page.locator('.asset-table tbody tr')).toHaveCount(1);
  await expect(page).not.toHaveURL(/page=2/);
  await page.getByRole('link', {name: 'api.example.test', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'api.example.test', exact: true})).toBeVisible();
  await expect(page.locator('.provenance-table tbody tr')).toHaveCount(3);
  await page.reload();
  await expect(page.locator('.provenance-table tbody tr')).toHaveCount(3);
  await expect(page.getByRole('heading', {name: 'DNS chưa được kiểm tra'})).toBeVisible();
});

test('tạo project, chạy scan, cập nhật assets và tải hai định dạng báo cáo', async ({page}) => {
  await page.goto('/projects');
  await page.getByRole('button', {name: 'Tạo project', exact: true}).click();
  await page.getByRole('textbox', {name: /Tên project/}).fill('Case kiểm thử giao diện');
  await page.getByRole('textbox', {name: /Root domain/}).fill('ui-lab.test');
  await page.getByRole('textbox', {name: /Tham chiếu ROE/}).fill('ROE-UI-TEST');
  await page.getByRole('checkbox', {name: /Tôi xác nhận domain/}).check();
  await page.getByRole('dialog').getByRole('button', {name: 'Tạo project', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Case kiểm thử giao diện', exact: true})).toBeVisible();
  await page.getByRole('link', {name: 'Chạy scan', exact: true}).click();
  await expect(page.locator('.tool-choice').filter({hasText: 'Subfinder'}).getByRole('checkbox')).toBeDisabled();
  await expect(page.getByRole('button', {name: 'Chạy scan demo'})).toBeDisabled();
  await page.getByRole('checkbox', {name: /Tôi đã đọc Scope/}).check();
  await page.getByRole('button', {name: 'Chạy scan demo'}).click();
  await page.locator('.scan-tabs').getByRole('link', {name: /Assets/}).click();
  await expect(page.locator('.asset-table tbody tr')).toHaveCount(3);
  await expect(page.locator('.scan-status-strip .status-completed')).toBeVisible();
  await expect(page.locator('.asset-table tbody tr')).toHaveCount(4);
  await page.locator('.scan-tabs').getByRole('link', {name: 'So sánh công cụ'}).click();
  await expect(page.locator('.overlap-value strong')).toHaveText('50%');
  await page.locator('.scan-tabs').getByRole('link', {name: 'Báo cáo'}).click();
  await page.getByRole('button', {name: 'Tạo báo cáo', exact: true}).click();
  await expect(page.locator('.report-paper h3')).toHaveText('Case kiểm thử giao diện');
  const jsonEvent = page.waitForEvent('download');
  await page.getByRole('button', {name: 'JSON', exact: true}).click();
  const jsonDownload = await jsonEvent; const jsonPath = await jsonDownload.path();
  expect(jsonDownload.suggestedFilename()).toMatch(/\.json$/);
  const wrapper = JSON.parse(await readFile(jsonPath!, 'utf8'));
  expect(wrapper.model.assets).toHaveLength(4);
  expect(wrapper.model.assets.every((asset: {hostname: string}) => asset.hostname.endsWith('.ui-lab.test'))).toBe(true);
  expect(wrapper.snapshot_sha256).toMatch(/^[a-f0-9]{64}$/);
  const htmlEvent = page.waitForEvent('download');
  await page.getByRole('button', {name: 'HTML', exact: true}).click();
  const htmlDownload = await htmlEvent;
  const html = await readFile((await htmlDownload.path())!, 'utf8');
  expect(html).toContain(wrapper.snapshot_sha256);
  expect(html).not.toMatch(/<script|<iframe/);
  await page.reload();
  await expect(page.locator('.report-paper h3')).toHaveText('Case kiểm thử giao diện');
});

test('hủy scan đang chạy giữ nguồn đã hoàn tất', async ({page}) => {
  await startScan(page);
  await expect(page.locator('.data-table .status-succeeded').first()).toBeVisible();
  await page.getByRole('button', {name: 'Hủy scan', exact: true}).click();
  await page.getByRole('button', {name: 'Xác nhận hủy scan'}).click();
  await expect(page.locator('.scan-status-strip .status-cancelled')).toBeVisible();
  await expect(page.locator('.data-table .status-succeeded')).toHaveCount(1);
  await page.locator('.scan-tabs').getByRole('link', {name: /Assets/}).click();
  await expect(page.locator('.asset-table tbody tr')).toHaveCount(3);
});

test('hai tab sửa Scope phát hiện version conflict và giữ draft', async ({page, context}) => {
  await openPrimary(page); const url = page.url();
  const other = await context.newPage(); await other.goto(url);
  await page.getByRole('button', {name: 'Cấu hình', exact: true}).click();
  await other.getByRole('button', {name: 'Cấu hình', exact: true}).click();
  await page.getByRole('textbox', {name: 'Hostname loại trừ'}).fill('dev.example.test');
  await page.getByRole('checkbox', {name: /Tôi xác nhận Scope mới/}).check();
  await page.getByRole('button', {name: 'Lưu Scope'}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await other.getByRole('textbox', {name: 'Hostname loại trừ'}).fill('mail.example.test');
  await other.getByRole('checkbox', {name: /Tôi xác nhận Scope mới/}).check();
  await other.getByRole('button', {name: 'Lưu Scope'}).click();
  await expect(other.locator('.conflict-box')).toContainText('Scope mới nhất: v2');
  await expect(other.getByRole('textbox', {name: 'Hostname loại trừ'})).toHaveValue('mail.example.test');
  await expect(other.getByRole('button', {name: 'Lưu Scope'})).toBeDisabled();
});

test('lưu trữ project chuyển sang danh sách lưu trữ, không mất dữ liệu', async ({page}) => {
  await page.goto('/projects'); await page.getByRole('link', {name: /Kiểm chứng pipeline/}).click();
  await page.getByRole('button', {name: 'Lưu trữ project', exact: true}).click();
  await page.getByRole('button', {name: 'Xác nhận lưu trữ'}).click();
  await expect(page.locator('.notice-warning')).toContainText('Project đã lưu trữ');
  await page.goto('/projects?archived=true');
  await expect(page.getByRole('link', {name: /Kiểm chứng pipeline/})).toBeVisible();
});

test('giao diện mobile không tràn trang và mở được điều hướng', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/projects');
  await expect(page.getByRole('heading', {name: 'Không gian điều tra'})).toBeVisible();
  await page.screenshot({path: '/tmp/osint-dashboard-mobile.png', fullPage: true});
  const width = await page.evaluate(() => ({viewport: window.innerWidth, document: document.documentElement.scrollWidth,
    overflow: [...document.querySelectorAll('body *')].filter(element => element.getBoundingClientRect().right > window.innerWidth + 1 && !element.closest('.table-scroll')).slice(0, 12).map(element => ({tag: element.tagName, class: element.className, right: element.getBoundingClientRect().right}))}));
  expect(width.document, JSON.stringify(width)).toBeLessThanOrEqual(width.viewport);
  await page.getByRole('button', {name: 'Mở điều hướng'}).click();
  await page.locator('.main-nav').getByRole('link', {name: 'Công cụ'}).click();
  await expect(page.getByRole('heading', {name: 'Bộ công cụ'})).toBeVisible();
  await expect(page.locator('.sidebar')).not.toHaveClass(/is-open/);
});
