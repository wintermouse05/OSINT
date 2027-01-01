# Kiểm chứng WP-02

**Ngày:** 12/12/2026 · **Kết quả:** done ở tầng persistence/queue PostgreSQL. [Kế hoạch](../../../../platform/docs/dac-ta-dashboard/08-ke-hoach-trien-khai.md).

## 1. Phạm vi và môi trường

Nguồn: [Infrastructure](../../../../sources/infrastructure/README.md), [migration](../../../../sources/infrastructure/migrations/001-initial.sql), [DB integration tests](../../../../sources/tests/postgres/database.test.mjs).

| Thành phần | Phiên bản hoặc kết quả |
| --- | --- |
| Node.js / TypeScript | 22.22.1 / 5.9.3 |
| Driver pg / type pg | 8.16.3 / 8.15.6 |
| PostgreSQL thực | 16.16, xác nhận bằng SHOW server_version |
| Dev test wrapper | embedded-postgres 16.16.0-beta.19 |
| Schema | Tám bảng nghiệp vụ và schema_migrations |
| Build / dependency / schema | Pass |
| Unit/contract tests | 125/125 pass |
| PostgreSQL integration | 28/28 pass |

Máy không có PostgreSQL hệ thống và tài khoản không truy cập Docker socket. Harness dùng binary PostgreSQL với cluster tạm, user thường, cổng loopback ngẫu nhiên và credential sinh khi chạy, không log. Cluster bị dừng/restart để kiểm persistence rồi dọn sau test. Không sửa service hoặc dữ liệu hệ thống.

## 2. Kết quả đối chiếu

| Nhóm | Hành vi đã kiểm |
| --- | --- |
| Migration | Đủ tám bảng; replay checksum no-op; checksum đổi bị chặn |
| Admission | Tám request cùng key chỉ tạo một scan/event; khác payload conflict; replay bỏ qua registry/Scope hiện tại; rollback không để row dang dở |
| Queue và claim | Admission đồng thời không vượt 10 queued; một active/lease; claim rollback không cấp owner/event |
| Scope | Hai PATCH chỉ một version thắng; no-op/name không tăng Scope version; active chỉ thu hẹp, CIDR con hợp lệ và mở rộng bị chặn |
| Provenance | Một hostname, hai nguồn; replay batch không nhân ref; ref sai làm rollback batch; chặn ngoài Scope/cross-scan |
| Observation | DNS IP và HTTP 403 được giữ; không thêm collection source; ref sai contract bị chặn |
| Ownership | Sai session/epoch bị từ chối; terminate connection giữa transaction làm rollback; recovery giữ step đã succeeded và không chạy lại tool |
| Trạng thái | Claim/cancel và cancel/finalize concurrent; chỉ một final cursor; step/run/event cùng transaction, replay không lặp event |
| Event/evidence | Cursor trên 2^53 giữ nguyên; Scope/preflight/parser event; cache sau terminal không sửa hash/metric/cursor; kết quả kiểm chứng cũ hơn không ghi đè |
| Report/restart | Metadata publication/replay bất biến; DB restart giữ UUID/hash/asset/source/event/report; DB unavailable không giả queue rỗng |

[test-summary.json](test-summary.json) ghi thống kê và hash nguồn/SQL/test. [postgres.tap](postgres.tap) và [unit.tap](unit.tap) là log của phiên kiểm chứng, đường dẫn workspace được thay bằng placeholder nếu xuất hiện. Harness của binary có exit hook nên TAP integration kết thúc ở plan 1..28; tổng được đối chiếu với 28 dòng ok, không có not ok và process exit code 0.

## 3. Lệnh chạy

Chạy từ `sources/` với dependency đã cài:

```bash
node node_modules/typescript/bin/tsc -b
node frontend/node_modules/vite/bin/vite.js build --config frontend/vite.config.ts
node scripts/check-boundaries.mjs
node scripts/check-schemas.mjs
node --test --experimental-test-isolation=none --test-reporter=tap --test-reporter-destination=/tmp/osint-wp02-unit.tap tests/*.test.mjs
node --test --experimental-test-isolation=none --test-concurrency=1 tests/postgres/*.test.mjs > /tmp/osint-wp02-postgres.tap
```

DB test chạy ngoài sandbox vì sandbox chặn localhost listen. Không chạy lại Chrome E2E trong WP-02 vì không thay frontend; 23 ca Chrome ở WP-01 là kết quả lịch sử, không cộng vào số test của phiên DB này. Production build vẫn có cảnh báo chunk trên 500 kB từ mốc HTTP validator; bundle không đổi so với WP-01.

## 4. Giới hạn

Chưa có API server hoặc tiến trình Worker nhận queue và chạy CLI thật. Raw register, verification cache và report publication ở đây chỉ kiểm metadata/transaction; fixture có hash/path tổng hợp, không tạo file evidence hay báo cáo thật. File Store/Runner/HttpTransport thuộc WP-03; API/Worker ghép hệ thống thuộc WP-04; file report/kiểm hash byte thuộc WP-07. Chưa đo API P95, tài nguyên lab, đường mạng hoặc SEC-02–SEC-04; chưa đóng task wiki/case study hay nghiệm thu toàn MVP.
