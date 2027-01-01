# Kiểm chứng WP-00

**Ngày:** 12/12/2026 · **Kết quả:** done ở tầng demo/UI. [Kế hoạch](../../../../platform/docs/dac-ta-dashboard/08-ke-hoach-trien-khai.md).

## 1. Phạm vi

Sửa trạng thái từng step và progress, coverage phân biệt 0/null/blocked, report_capability và báo cáo diagnostic không asset. Giữ dữ liệu localStorage cũ; trạng thái Core hoặc coverage còn thiếu hiển thị Chưa xác định. Không chạy OSINT, DNS hoặc HTTP tới target.

Source chính: [ViewModel](../../../../sources/frontend/src/data/types.ts), [adapter demo](../../../../sources/frontend/src/data/demo-gateway.ts), [Pipeline](../../../../sources/frontend/src/components/scan-pipeline.tsx), [Scan](../../../../sources/frontend/src/pages/scan.tsx), [Reports](../../../../sources/frontend/src/pages/reports.tsx). Kiểm thử mới: [wp00.spec.ts](../../../../sources/frontend/tests/wp00.spec.ts).

## 2. Môi trường và kết quả

| Hạng mục | Kết quả | Ghi nhận |
| --- | --- | --- |
| Node.js / TypeScript | 22.22.1 / 5.9.3 | Dependency hiện có, không cài thêm |
| Vite / Playwright | 7.3.8 / 1.65.2 | Chrome channel, một worker test |
| TypeScript và Vite production build | Pass | Bundle build thành công |
| Dependency và schema parity | Pass | Tám package; bốn schema/fixture runtime khớp thiết kế |
| Core/Contracts | Pass | Năm tệp test hoàn thành, không lỗi |
| Chrome E2E | 15/15 pass | Bảy ca cũ và tám ca WP-00; cổng riêng 8081 |

[test-summary.json](test-summary.json) là dữ liệu trích từ Playwright JSON: thời điểm UTC, kết quả từng ca và hash SHA-256 các file nguồn/test tương ứng. Không lưu cấu hình môi trường đầy đủ hoặc đường dẫn máy cá nhân vào summary. Hash chỉ đối chiếu phiên bản file, không chứng minh kết quả thu thập OSINT.

## 3. Đối chiếu hành vi

| Tình huống | Kết quả đã kiểm |
| --- | --- |
| Hai collector failed | Merge skipped, reason NO_SUCCESSFUL_COLLECTOR, progress 3/3 |
| Bước sau failed | Step merge đã succeeded giữ nguyên |
| Dữ liệu cũ thiếu steps/coverage | Core Chưa xác định, progress không tính unknown là terminal; không xóa dữ liệu |
| HTTP checked=5, positive=0 | Hiện 0 response, mẫu số 5; DNS checked vẫn là số đã đo |
| Chưa yêu cầu / blocked / partial | Giá trị null không thành 0; blocked tách checked và giữ reason |
| Failed scan không asset | Tạo diagnostic, giữ lỗi/step/coverage; tải HTML/JSON cùng snapshot hash và reload |
| Active rồi hủy queued | Active chặn export; cancelled cho diagnostic, không có step succeeded, ghi rõ chưa thực thi công cụ |
| Mobile 390 px | Pipeline không làm tràn trang; mã reason được xuống dòng |

![Pipeline của scan failed trên viewport 390 px, merge có trạng thái skipped](scan-failed-mobile.png)

## 4. Lệnh kiểm chứng

Chạy từ `sources/` với dependency đã cài. Các lệnh bên dưới là lệnh của phiên kiểm chứng; cổng test 8081 tránh dịch vụ đang dùng 8080.

```bash
node node_modules/typescript/bin/tsc -b
node frontend/node_modules/vite/bin/vite.js build --config frontend/vite.config.ts
node scripts/check-boundaries.mjs
node scripts/check-schemas.mjs
node --test tests/*.test.mjs
OSINT_E2E_PORT=8081 PLAYWRIGHT_JSON_OUTPUT_NAME=/tmp/osint-wp00-playwright.json node frontend/node_modules/@playwright/test/cli.js test --config frontend/playwright.config.ts --reporter=list,json
```

Sandbox của môi trường kiểm chứng chặn listen localhost; Chrome/Vite được chạy ngoài sandbox để kiểm cổng loopback. Server test do Playwright mở/đóng, không dừng dịch vụ có sẵn trên 8080. Hai lần đầu của test queued cancel lỗi do điều khiển clock/đợi mutation trong test; bản cuối giữ timer React Query hoạt động và chờ xác nhận cancel trước đổi Date.

## 5. Giới hạn

Kết quả chỉ xác nhận AC-17/18 và phần trình bày của AC-23 trong fixture/demo, cùng regression giao diện hiện có. PostgreSQL, event persistence, Runner/File Store thật, tool thật, HTTP guard và evidence verification chưa được triển khai/nghiệm thu bởi WP-00. Report vẫn nằm trên trình duyệt. Machine schema HTTP v1.1 và tích hợp server tiếp tục ở WP-01–WP-08; chưa đóng task wiki hoặc case study.
