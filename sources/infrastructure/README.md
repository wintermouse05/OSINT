# Infrastructure và PostgreSQL

[Sources](../README.md) · [DD-03](../../platform/docs/dac-ta-dashboard/detail-design/03-database-va-transaction.md)

## 1. Phạm vi

WP-02 đã có migration và Repository PostgreSQL bên cạnh các adapter bộ nhớ của mốc trước. Runtime dùng pg 8.16.3, type pg 8.15.6; Core/Plugin chỉ dùng type/port Contracts, không import driver. Worker process, File Store và API server vẫn cần các WP tiếp theo.

| Module | Trách nhiệm |
| --- | --- |
| [database.ts](src/postgres/database.ts) | Pool, transaction một client, schema và Worker lease |
| [migrate.ts](src/postgres/migrate.ts) | Migration có advisory lock/checksum |
| [projects.ts](src/postgres/projects.ts) | Project/Scope, version PATCH, no-op và quy tắc active |
| [scans.ts](src/postgres/scans.ts) | Admission, claim, run/step, cancel/finalize/recovery và event |
| [results.ts](src/postgres/results.ts) | Artifact metadata, projection, Provenance, query và verification cache |
| [reports.ts](src/postgres/reports.ts) | Publication/replay metadata report sau terminal |
| [queue.ts](src/postgres/queue.ts) | Query queue cùng snapshot, filter và phân trang |

## 2. Schema và migration

[001-initial.sql](migrations/001-initial.sql) tạo sáu bảng gốc projects/scans/tool_runs/assets/asset_sources/raw_results, thêm reports và scan_events. Bảng kỹ thuật schema_migrations lưu version/checksum/applied_at, không thay một bảng nghiệp vụ. Không có script tự drop hoặc reset dữ liệu.

Migration chạy dưới lock 61003, mọi statement và bản ghi version cùng transaction. Chạy lại cùng checksum là no-op; file đã áp dụng bị đổi hoặc mất khỏi source làm MIGRATION_MISMATCH. Mỗi môi trường cần DB riêng và DATABASE_URL được cấp ngoài Git; OSINT_DB_SCHEMA mặc định public, chỉ nhận tên schema trong allowlist cú pháp. User migration phải có quyền tạo schema/table; user ứng dụng cần quyền theo cấu hình triển khai sau này.

Từ `sources/`, sau khi cấp DATABASE_URL cho process:

```bash
npm exec --yes --package=pnpm@10.34.9 -- pnpm db:migrate
```

Lệnh build Infrastructure/Contracts rồi chạy migration; không in connection string hoặc credential. Migration process hoàn tất trước API/Worker theo DD-07. Việc dựng service PostgreSQL trong Docker Compose thuộc WP-08, chưa được tạo bởi lệnh này.

## 3. Transaction và quyền ghi

Admission lấy transaction lock 61002, tra idempotency key/hash trước project/readiness/registry/queue. Key cũ trả scan cũ, không gọi prepare. Key mới khóa project, kiểm Scope version/quyền, gọi prepare để compile từ cache trong RAM, kiểm tối đa 10 queued rồi insert scan/run/step và SCAN_QUEUED cùng commit. Callback prepare không được chạy mạng hoặc binary trong transaction. Request hash phải được application service tính theo payload chuẩn hóa của WP-01.

WorkerLease giữ session lock 61001 trên một connection riêng. Claim và các thao tác ghi Worker chạy nối tiếp trên chính connection đó, không chuyển lock về pool và ghi bằng connection khác. Mất connection hủy transaction chưa commit ở PostgreSQL; session mới chỉ lấy được lease sau khi lock cũ đã mất. Epoch/session trong row tiếp tục bảo vệ các lần ghi. Claim trả owner sau commit; unique index chặn hai scan running/cancelling. API cancel/Project PATCH dùng pool riêng.

Mỗi writer khóa scan trước run/asset; PATCH chỉ khóa project và không ghi per-scan event. Worker đọc version project qua MVCC rồi recordScopeRevocation, ghi event và cancelling cùng transaction. Parser/step/preflight/recovery/finalization event dùng allowlist từ HTTP Contracts. Event key chống lặp; cùng key khác nội dung trả EVENT_CONFLICT. Heartbeat không phát event theo mỗi poll.

Transaction đặt lock_timeout 5 giây và statement_timeout 15 giây, không giữ qua CLI/file/network. Khi publish terminal, step chưa chạy chỉ được chốt do cancel/fatal/recovery; normal finalize còn pending trả STATE_CONFLICT. Terminal scan, execution event và report bất biến. Verification cache/event được phép cập nhật sau terminal nhưng không đổi hash gốc, result_version, metric hoặc report đã publish.

## 4. Kết quả và report

Artifact register kiểm ref/Scope/step/epoch/path và metadata đóng/hash theo contract, chưa đọc file. Project batch tối đa 500 record, validate schema trước query, kiểm Scope và raw cùng scan/run. Hostname được upsert và refs gộp theo raw/run/index/pointer; DNS/HTTP thêm observation/IP vào asset có sẵn, không tạo thêm collection source. Query lọc/phân trang dùng SQL parameter và snapshot đọc ngắn; cursor bigint luôn là chuỗi. GET evidence chỉ metadata và lần kiểm chứng đã ghi nhận.

Report Repository chỉ công bố metadata từ Report Builder đã kiểm file. Nó kiểm scan terminal, version/cursor, kind, số asset, Scope/plan snapshot, path và idempotency; không render HTML/JSON hoặc xác minh hash byte. Register raw và recordVerification cũng không tự mở file. Các phép I/O và kiểm byte thật thuộc WP-03/07. Fixture DB dùng hash/path tổng hợp để kiểm dữ liệu; chúng không đại diện cho bằng chứng OSINT tồn tại.

## 5. Kiểm chứng DB thật

Từ `sources/`, sau khi cài dependency đã khóa:

```bash
npm exec --yes --package=pnpm@10.34.9 -- pnpm test:db
```

Harness chạy PostgreSQL binary từ dev dependency embedded-postgres 16.16.0-beta.19; server đã kiểm chứng trả version 16.16. Đây là PostgreSQL thực, không phải DB mô phỏng trong RAM. Theo [tài liệu embedded-postgres](https://github.com/leinelissen/embedded-postgres), wrapper cấp binary và có tùy chọn phục hồi symlink; harness bật autoRehydrateSymlinks để không cần cho phép postinstall diện rộng.

Harness chọn cổng loopback còn trống, tạo cluster/schema trong thư mục tạm, sinh credential ngẫu nhiên không log, chạy bằng user thường và không tạo OS user. Test dừng/restart cùng cluster để kiểm persistence, sau đó đóng process và dọn đúng thư mục đã tạo. Không cần Docker socket; database của người vận hành không tham gia test. Binary/wrapper này chỉ phục vụ dev test, không chọn image production thay cho Docker Compose đã thiết kế.

28 integration test kiểm migration, queue/idempotency, race, Scope PATCH/CIDR, owner/lease/epoch, rollback, FK cross-scan, raw/projection, observation, event/cursor, metadata report và restart. [Bằng chứng WP02](../../data/platform/verification/WP02/README.md) tách kết quả DB khỏi nghiệm thu tool/HTTP guard/API.
