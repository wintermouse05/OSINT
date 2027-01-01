# Kiểm chứng WP-01

**Ngày:** 12/12/2026 · **Kết quả:** done ở tầng contract/Gateway. [Kế hoạch](../../../../platform/docs/dac-ta-dashboard/08-ke-hoach-trien-khai.md).

## 1. Phạm vi

HTTP view v1.1, runtime validation, public schema/default Plugin, admission helper tra replay trước registry và đồng bộ Gateway/demo. Không triển khai HTTP server, PostgreSQL, Worker hoặc OSINT tool thật.

Nguồn: [HTTP contract](../../../../sources/contracts/http-schemas/README.md), [JSON Schema](../../../../sources/contracts/http-schemas/dashboard.schema.json), [fixtures](../../../../sources/contracts/http-schemas/fixtures.json), [Node tests](../../../../sources/tests/http-contracts.test.mjs), [Chrome tests](../../../../sources/frontend/tests/wp01.spec.ts).

## 2. Kết quả

| Hạng mục | Kết quả | Phạm vi |
| --- | --- | --- |
| TypeScript và Vite build | Pass | Node 22.22.1, TypeScript 5.9.3, Vite 7.3.8 |
| Node tests | 125/125 pass | Bộ cũ, boundary HTTP và 65 ca contract mới |
| Chrome E2E | 23/23 pass | 15 regression và tám ca Gateway mới; Playwright 1.65.2 |
| Record schema parity | Pass | Bốn schema Core/fixture khớp tài liệu, không đổi contract v1.0 |
| HTTP schema | Pass | 32 definition, 21 payload hợp lệ và 39 payload sai được kiểm |
| Cài dependency | Pass, offline | Chỉ thêm workspace link frontend tới Contracts; không thêm thư viện ngoài |

[test-summary.json](test-summary.json) giữ thời điểm UTC, thống kê, tên/kết quả từng ca Chrome, thống kê Node và hash nguồn/schema/fixture. Dữ liệu trích từ báo cáo test, không xuất cấu hình môi trường hoặc đường dẫn máy cá nhân. Các UUID/hash/domain/IP trong fixture không chứng minh có file hoặc dữ liệu OSINT thật.

## 3. Hành vi đã kiểm

- Số 0, false và null qua JSON round-trip không bị đổi nghĩa; duration âm, coverage/progress sai và field ngoài allowlist bị từ chối.
- Cursor 9007199254740993 giữ dưới dạng chuỗi; cursor dạng number, vượt bigint hoặc lặp/thứ tự sai bị chặn.
- Schema secret/writeOnly/nested/unsupported không lộ ra UI; resolve public key trước default, không coercion hoặc mutate input.
- Replay cùng payload không load registry; khác payload conflict. Collector thứ ba cùng contract được xử lý qua schema/default mà không nhánh theo tên tool.
- POST scan/replay dùng accepted DTO đúng ví dụ API, giữ nguyên key/payload và boolean false; tham số bị bỏ qua được chuẩn hóa thành object rỗng tường minh.
- Health 503 giữ body chẩn đoán; queue 503 trả lỗi DB_UNAVAILABLE. API mất kết nối không fallback demo.
- Evidence chỉ metadata, không nhận query path; report model/metadata giữ scan ID, kind và snapshot hash tương ứng, không nhận model demo từ API.
- UI cũ vẫn tạo project/scan, hủy, filter, giữ Scope conflict, xuất report và đọc legacy data.

## 4. Lệnh kiểm chứng

Chạy từ `sources/`:

```bash
node node_modules/typescript/bin/tsc -b
node frontend/node_modules/vite/bin/vite.js build --config frontend/vite.config.ts
node scripts/check-boundaries.mjs
node scripts/check-schemas.mjs
node --test --experimental-test-isolation=none --test-reporter=tap --test-reporter-destination=/tmp/osint-wp01-unit.tap tests/*.test.mjs
OSINT_E2E_PORT=8081 PLAYWRIGHT_JSON_OUTPUT_NAME=/tmp/osint-wp01-playwright.json node frontend/node_modules/@playwright/test/cli.js test --config frontend/playwright.config.ts --reporter=list,json
```

Node chạy không tách process để môi trường sandbox xuất được từng test case. Chrome/Vite chạy ngoài sandbox do loopback listen bị chặn; Playwright mở/đóng server riêng trên 8081. API trong test được intercept và trả fixture, không phải backend đã chạy.

## 5. Giới hạn

DB transaction/concurrency, persisted event/raw, Worker recovery, file hash verification và tool/network guard chưa được nghiệm thu. Demo health cố ý unavailable; event fixture tối thiểu và evidence rỗng không thay dữ liệu backend. Vite cảnh báo chunk trên 500 kB sau khi bổ sung Ajv/schema vào browser; bundle JavaScript khoảng 647 kB, gzip 179 kB. Chưa đo tài nguyên hoặc API P95 trên máy lab.

WP-02 là bước tiếp theo để triển khai migration tám bảng, Repository và queue. Form tham số đầy đủ ở UI thuộc WP-05. Chưa đóng task wiki hoặc case study từ kết quả contract này.
