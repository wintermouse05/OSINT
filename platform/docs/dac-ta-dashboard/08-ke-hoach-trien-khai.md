# Kế hoạch triển khai Dashboard

[Mục lục đặc tả](README.md) · [Detail Design](detail-design/README.md) · [Nghiệm thu](06-an-toan-va-nghiem-thu.md)

**Ngày cập nhật:** 12/12/2026. Phạm vi là hoàn thiện MVP tích hợp cho máy lab cục bộ, một người vận hành; sau đó bổ sung chức năng phục vụ phần còn lại của đồ án. Tài liệu này quản lý các gói công việc Dashboard, không tự thay trạng thái task hoặc case study trong wiki.

## 1. Hiện trạng và nguyên tắc tiến độ

| Thành phần | Đầu vào hiện có | Phần còn thiếu |
| --- | --- | --- |
| Contracts/Core | Bốn JSON Schema, compiler, executor collection, merge/Provenance/metric, port và adapter bộ nhớ | HTTP DTO vận hành, persistence và kiểm chứng port thật |
| Plugin | Hai collector mock JSONL/CSV | Subfinder, crt.sh, DNS và HTTP Adapter thật |
| Backend/Worker | Backend skeleton, Core có thể chạy bằng fixture | NestJS/Fastify API, PostgreSQL queue, Worker process và recovery |
| Giao diện | React demo: project/Scope, scan, asset, comparison, report; HTTP adapter đã chuẩn bị | Nối API thật, sửa step/coverage, tham số Plugin, operations, event, runtime và evidence |
| Store/report | Artifact và report được mô phỏng trong demo | File Store bền vững, verification, report snapshot phía server |

59 test Core/Contracts và bảy E2E Chrome được ghi nhận đạt **ngày 06/12/2026** trong [README nguồn](../../../sources/README.md) và [mốc demo](detail-design/README.md#7-mốc-giao-diện-demo). Đây là kết quả lịch sử của fixture/demo, không phải lần chạy mới ngày 12/12 và không chứng minh API/DB/Worker/tool thật đã nghiệm thu.

Hai lỗi trình bày đã được sửa trong WP-00: merge hiển thị theo trạng thái riêng; counter giữ số 0 và phân biệt chưa đo. WP-00–WP-02 đã done ở tầng demo/contract/persistence ngày 12/12/2026; WP-03–WP-08 vẫn todo. PostgreSQL đã có integration test thật; API/Worker/tool chưa được ghép và nghiệm thu end-to-end.

Trạng thái sử dụng: todo, doing, verify, done. Chỉ chuyển done khi có implementation, kiểm thử phù hợp và đường dẫn bằng chứng. Nếu một phần cần điều kiện bên ngoài, ghi rõ điều kiện ở nhật ký WP và tiếp tục phần độc lập; không đánh dấu cả gói hoàn thành. Task wiki chỉ được đóng khi đủ tiêu chí riêng của task, không vì một WP có liên quan đã xong.

## 2. Thứ tự và dependency

P0 là nền tảng hoặc điều kiện chặn nghiệm thu tích hợp; P1 là phần chức năng cần hoàn thiện trong MVP. WP-00 được làm trước để sửa lỗi trình bày đã biết, không thay ưu tiên nền tảng của WP-01–04.

| Gói | Ưu tiên và đầu ra | Phụ thuộc | Trạng thái | Ước lượng |
| --- | --- | --- | --- | --- |
| WP-00 | P1: sửa step status, coverage và điều kiện diagnostic trên fixture | Không | done | 1–2 ngày công |
| WP-01 | P0: HTTP contract v1.1 và registry public schema | WP-00 | done | 2–3 ngày công |
| WP-02 | P0: migration tám bảng, Repository và queue | WP-01 | done | 3–4 ngày công |
| WP-03 | P0: File Store, Runner và HttpTransport | WP-01, WP-02 | todo | 3–5 ngày công |
| WP-04 | P0: API và Worker tích hợp với PostgreSQL | WP-02, WP-03 | todo | 4–6 ngày công |
| WP-05 | P1: giao diện vận hành và nối API thật | WP-00, WP-01, WP-04 | todo | 3–5 ngày công |
| WP-06 | P0: collector thật, DNS và HTTP qua điều kiện kiểm chứng | WP-03, WP-04, WP-05 | todo | 4–7 ngày công |
| WP-07 | P1: report server, diagnostic và evidence verification | WP-03, WP-04, WP-05 | todo | 3–5 ngày công |
| WP-08 | P0: đóng gói và nghiệm thu lab | WP-05, WP-06, WP-07 | todo | 3–5 ngày công |

Tổng ước lượng ban đầu **26–42 ngày công cho một người**, không phải lịch giao cố định. Ước lượng giả định có môi trường PostgreSQL/Docker, domain lab được cấp quyền và tool đáp ứng capability đã thiết kế; chưa tính thời gian chờ cấp quyền/credential, xử lý thay đổi lớn của tool hoặc mở rộng guard ngoài stack hiện tại. Đánh giá lại sau WP-02 và khi kiểm chứng capability HTTP ở WP-06.

```mermaid
flowchart LR
    W0[WP-00: sửa hiển thị] --> W1[WP-01: HTTP contract]
    W1 --> W2[WP-02: PostgreSQL]
    W2 --> W3[WP-03: Store và Runner]
    W3 --> W4[WP-04: API và Worker]
    W4 --> W5[WP-05: UI nối API]
    W5 --> W6[WP-06: tool và guard]
    W5 --> W7[WP-07: report và evidence]
    W6 --> W8[WP-08: nghiệm thu lab]
    W7 --> W8
```

WP-07 có thể kiểm chứng bằng fixture khi WP-06 chưa chạy nguồn mạng; không phụ thuộc vào kết quả scan domain bên ngoài để viết Report Builder. Chỉ bắt đầu phần công việc khi dependency tương ứng đủ contract và test, không nối API vào kết quả giả rồi ghi nhận là tích hợp thật.

## 3. Các gói công việc MVP

### 3.1. WP-00 — Trạng thái và coverage

Thiết kế: [màn hình](02-luong-va-man-hinh.md), [DD-05](detail-design/05-frontend.md). Truy vết: WEB-33/34/39, [T035](../../../OSINT-Wiki/08-tasks/T035.md), [T037](../../../OSINT-Wiki/08-tasks/T037.md).

- [x] Bổ sung fixture/ViewModel tối thiểu cho step status, coverage và report_capability; phần schema dùng chung được hoàn thiện ở WP-01.
- [x] Bỏ cách suy merge succeeded từ scan terminal; giữ succeeded/skipped/cancelled theo trạng thái từng step, thiếu dữ liệu thì Chưa xác định.
- [x] Sửa hiển thị 0/null cho counter; phân biệt chưa yêu cầu, partial, blocked và đã đo nhưng không có response.
- [x] Dùng report_capability cho diagnostic preview, không chặn chỉ vì asset rỗng; vẫn ghi rõ chế độ demo.
- [x] Chạy component/E2E fixture cho AC-17/18 và phần UI của AC-23, lưu kết quả; không ghi API tích hợp đạt.

Điều kiện done: tái hiện được hai lỗi cũ bằng fixture, UI mới hiển thị đúng và build hiện có đạt. Không đòi viết lại các màn hình demo đã có.

Kết quả ngày 12/12/2026: TypeScript/Vite build, kiểm tra dependency/schema, bộ Core và 15 E2E Chrome đạt, gồm tám ca mới ở [wp00.spec.ts](../../../sources/frontend/tests/wp00.spec.ts). Bằng chứng tại [WP00](../../../data/platform/verification/WP00/README.md). Các DTO mới chỉ là ViewModel tối thiểu, giữ tương thích dữ liệu demo cũ; machine schema HTTP v1.1, persistence và kiểm chứng tích hợp AC-17/18/23 vẫn thuộc các WP tiếp theo. Không đóng T035/T037 chỉ từ kết quả này.

### 3.2. WP-01 — HTTP contract và cấu hình Plugin

Thiết kế: [API](04-api.md), [DD-01](detail-design/01-contracts-va-plugin.md), [DD-04](detail-design/04-backend-va-api.md). Truy vết: WEB-35–40, [T028](../../../OSINT-Wiki/08-tasks/T028.md).

- [x] Hiện thực schema/type HTTP view v1.1 cho steps/progress/coverage/runtime, health, queue, events, evidence và report_capability/report_kind.
- [x] Chuẩn hóa counter 0/null, blocked và sequence dạng chuỗi bigint; bổ sung fixture hợp lệ/sai và error mapping thống nhất với Gateway.
- [x] Công bố schema/default tham số an toàn và parameter_form supported/unsupported từ registry; tách secret binding khỏi public view.
- [x] Validate public key trước resolve default/schema đầy đủ; kiểm replay trước registry hiện tại, không sửa submission đã giữ key.
- [x] Đồng bộ demo và HTTP adapter với contract mới; giữ nguyên bốn record schema Core v1.0 nếu không có thay đổi record nghiệp vụ.

Điều kiện done: fixture round-trip qua validator/Gateway giữ đúng 0/null, lỗi schema và trường allowlist; collector cùng contract không cần nhánh UI theo tên tool. Bốn schema Core hiện có không được dùng thay schema HTTP mới.

Kết quả ngày 12/12/2026: [HTTP Contracts](../../../sources/contracts/http-schemas/README.md) có 32 definition, 21 fixture hợp lệ, 39 payload sai và resolver/schema projection; frontend chỉ import public HTTP export không có Node fs. TypeScript/Vite build, dependency/schema checks, 125 test Node và 23 test Chrome đạt. [Bằng chứng WP01](../../../data/platform/verification/WP01/README.md) chỉ đóng contract/Gateway: API được intercept trong test, chưa có server/DB/Worker; admission helper vẫn cần transaction ở WP-02/04 và widget tham số đầy đủ ở WP-05.

### 3.3. WP-02 — Database và queue

Thiết kế: [DD-03](detail-design/03-database-va-transaction.md). Truy vết: WEB-16/17/36/37/40, [T034](../../../OSINT-Wiki/08-tasks/T034.md), [T031](../../../OSINT-Wiki/08-tasks/T031.md).

- [x] Tạo migration có version cho sáu bảng gốc, reports và scan_events; thêm field runtime, report kind, final_event_sequence và verification cache.
- [x] Hiện thực Repository project/scan/run/asset/evidence/report/event; enforce FK cùng scan, owner/session/epoch và khóa theo DD-03.
- [x] Kiểm admission tối đa 10 queued, một active; idempotency cùng/khác payload và replay khi readiness/Scope/registry đổi.
- [x] Ghi event cùng state transaction, event_key chống lặp; finalize đóng execution cursor, chỉ cho ngoại lệ verification cache/event sau terminal.
- [x] Chạy integration bằng PostgreSQL test schema: race claim/cancel/finalize/PATCH, rollback và restart; không dùng in-memory để kết luận persistence đạt.

Điều kiện done: transaction và concurrency tests đạt, migration áp dụng lại an toàn theo version; API/Worker chưa nối không được coi đã hoàn thành chỉ vì có bảng.

Kết quả ngày 12/12/2026: [Infrastructure PostgreSQL](../../../sources/infrastructure/README.md) có migration/checksum và Repository, 28/28 integration test trên PostgreSQL 16.16 thật đạt cùng 125/125 unit/contract test và TypeScript/Vite build. Worker lease dùng chính connection giữ lock để ghi, mất connection rollback transaction đang dở. [Bằng chứng WP02](../../../data/platform/verification/WP02/README.md) chỉ đóng persistence/queue; chưa nối API/Worker hoặc kiểm file byte. Các hash/path trong DB test là fixture, chưa hoàn thành File Store/Report Builder hay task wiki liên quan.

### 3.4. WP-03 — Store, Runner và HttpTransport

Thiết kế: [DD-01](detail-design/01-contracts-va-plugin.md), [DD-02](detail-design/02-pipeline-va-worker.md), [DD-06](detail-design/06-artifact-va-bao-cao.md). Truy vết: [T032](../../../OSINT-Wiki/08-tasks/T032.md), [T033](../../../OSINT-Wiki/08-tasks/T033.md), [T038](../../../OSINT-Wiki/08-tasks/T038.md).

- [ ] Hiện thực File Store/raw sink streaming, byte cap, hash/finalize/register, InputReader kiểm refs và reconciliation orphan/missing.
- [ ] Hiện thực ProcessRunner executable/argv whitelist, shell=false, process group, deadline/abort và thu hồi process con trước kết thúc.
- [ ] Hiện thực HttpTransport cho operation provider được đăng ký, allowlist endpoint, response byte cap, abort và raw trước parse; không coi transport này thay guard HTTP probe tới target.
- [ ] Đo elapsed run/execution theo biên đã định; kiểm 0/null, timeout, disk-full và mất quyền owner.
- [ ] Hiện thực EvidenceVerificationService và cache/event có timestamp; test hash mismatch và race kiểm chứng sau terminal, giữ metadata gốc bất biến.

Điều kiện done: integration process/filesystem fixture đạt, không mất backpressure hoặc còn child process sau cancel. Chưa cần mục tiêu mạng thật để kiểm tầng này.

### 3.5. WP-04 — API và Worker tích hợp

Thiết kế: [DD-02](detail-design/02-pipeline-va-worker.md), [DD-04](detail-design/04-backend-va-api.md), [DD-07](detail-design/07-trien-khai-va-kiem-chung.md). Truy vết: [T029](../../../OSINT-Wiki/08-tasks/T029.md), [T030](../../../OSINT-Wiki/08-tasks/T030.md), [T031](../../../OSINT-Wiki/08-tasks/T031.md).

- [ ] Lắp NestJS/Fastify modules và Worker Node.js độc lập; cấp port qua composition, không đưa framework vào Core/Plugin.
- [ ] Nối project/Scope, create/cancel/history/assets/comparison với DB; claim job, heartbeat, owner fencing, current Scope checks và recovery không tự chạy lại mạng.
- [ ] Hiện thực health/queue/events/evidence query theo DTO; API đọc 503 có chẩn đoán, DB lỗi không giả empty result.
- [ ] Lưu step, parser summary, timeout/cancel/Scope revoke/recovery event và metrics/runtime thật từ Core/Runner vào DB.
- [ ] Phục vụ React build cùng Origin; bật Host/Origin guard, JSON limit, static fallback riêng và kiểm không lộ secret/path.
- [ ] Chạy end-to-end với process fixture thật qua API/Worker/PostgreSQL; restart từng process rồi đọc lại ID, hash, trạng thái và timeline.

Điều kiện done: trình duyệt tạo scan fixture qua API, Worker xử lý và kết quả còn sau restart; backend không fallback sang demo/RAM khi DB lỗi. Report server hoàn thiện riêng ở WP-07.

### 3.6. WP-05 — Giao diện vận hành

Thiết kế: [DD-05](detail-design/05-frontend.md). Truy vết: WEB-33–40, [T035](../../../OSINT-Wiki/08-tasks/T035.md), [T036](../../../OSINT-Wiki/08-tasks/T036.md).

- [ ] Nối UI với HTTP Gateway; biểu thị rõ demo/API, không tự chuyển sang demo khi lỗi kết nối.
- [ ] Sinh form parameter theo schema và default an toàn; unsupported/readiness/projection có lý do disable, giữ payload/key khi retry.
- [ ] Thêm trang /operations: health API/DB/Worker/storage và queue có filter/phân trang; không thêm nút ép claim hoặc tự retry scan.
- [ ] Hiển thị StepTable, coverage, timeline cursor và evidence metadata/verification_checked_at; dừng polling đúng route/tab/terminal.
- [ ] Render RuntimeChart từ DTO có số đo thật; giữ elapsed của run lỗi, không giả N/A cho 0 hoặc xếp run lỗi vào completed.
- [ ] Chạy AC-17–22 và UI AC-23/24 bằng API fixture; kiểm deep link, stale/error, body health 503, pagination và response provisional tới muộn.

Điều kiện done: các chức năng mới hoạt động với API/DB, thông báo thiếu dữ liệu có reason; test demo cũ vẫn phù hợp nhưng không thay bằng chứng tích hợp mới.

### 3.7. WP-06 — Tool thật và enrichment

Thiết kế: [Plugin/Pipeline](07-plugin-va-pipeline.md), [Scope và mạng](06-an-toan-va-nghiem-thu.md). Truy vết: [T029](../../../OSINT-Wiki/08-tasks/T029.md), [T032](../../../OSINT-Wiki/08-tasks/T032.md), [T033](../../../OSINT-Wiki/08-tasks/T033.md), [T038](../../../OSINT-Wiki/08-tasks/T038.md).

- [ ] WP-06a: khóa phiên bản/config/profile, tích hợp Subfinder và crt.sh qua port; kiểm output/parser fixture trước scan được cấp quyền, giữ provider set và raw/hash.
- [ ] Kiểm collect rỗng hợp lệ, nguồn lỗi/quota/format đổi, wildcard, trùng nguồn và Provenance; không đếm crt.sh API là CLI thứ hai hoặc provider nội bộ thành tool riêng.
- [ ] WP-06b: tích hợp DNS theo permitted_actions, A/AAAA/CNAME, NXDOMAIN/timeout/blocked, quota và coverage theo hostname.
- [ ] WP-06c: tích hợp ProjectDiscovery httpx, không redirect, kiểm địa chỉ tại kết nối và DNS rebinding bằng lab; chỉ bật readiness khi SEC-02–SEC-04 đạt.
- [ ] Kiểm thu hồi Scope khi queued/running, timeout/cancel cùng process con; lưu binary/parser/contract version và đường mạng thực dùng.
- [ ] Chạy ít nhất một scan được cấp quyền qua UI/API/Worker, kiểm asset/metric/runtime với raw thực; HTTP unavailable phải giữ lý do và task chưa done.

Điều kiện done: collector, DNS và HTTP trong phạm vi MVP có bằng chứng tương ứng. Nếu HTTP guard chưa chứng minh được, giữ capability unavailable và ghi WP-06c còn mở; vẫn tiếp tục passive/DNS được cấp quyền và WP-07. Không tự hạ tiêu chí để công bố toàn bộ MVP đạt. Root domain, ROE, allowed actions và credential chỉ là đầu vào bắt buộc lúc chạy mạng thật, không ngăn viết fixture/Repository/UI.

### 3.8. WP-07 — Report và evidence

Thiết kế: [so sánh/báo cáo](05-so-sanh-va-bao-cao.md), [DD-06](detail-design/06-artifact-va-bao-cao.md). Truy vết: WEB-27/28/39/40, [T037](../../../OSINT-Wiki/08-tasks/T037.md).

- [ ] Tạo report model từ snapshot terminal/result_version/final_event_sequence; tự chọn results/diagnostic, body POST vẫn rỗng và giữ idempotency.
- [ ] Cho failed/cancelled không asset và queued cancel có timeline xuất diagnostic, ghi rõ phần chưa chạy; active chưa xuất được.
- [ ] Verify lại mọi artifact đã đăng ký và refs trước export, cập nhật cache/event cả khi lỗi; missing/mismatch chặn cả hai loại report.
- [ ] Render HTML/JSON cùng model, escape/redaction/size cap, staging/atomic publication, hash snapshot/file và download đã verify.
- [ ] Nối preview/report_capability, refresh evidence sau attempt; test report cũ không đổi khi project/registry/cache kiểm chứng đổi.
- [ ] Chạy AC-11–13/23–24, timeout/render failure/replay và file-orphan cases bằng server/Store thật.

Điều kiện done: cặp HTML/JSON thực có cùng snapshot/hash và trạng thái, diagnostic không dựng raw/asset giả; frontend không tự tạo report thay server trong chế độ API.

### 3.9. WP-08 — Đóng gói và nghiệm thu

Thiết kế: [nghiệm thu](06-an-toan-va-nghiem-thu.md), [DD-07](detail-design/07-trien-khai-va-kiem-chung.md). Truy vết: [T038](../../../OSINT-Wiki/08-tasks/T038.md), [T039](../../../OSINT-Wiki/08-tasks/T039.md).

- [ ] Hoàn thiện Docker Compose/migrate/build, lockfile, cấu hình mẫu không secret và một hướng dẫn chạy chuẩn cục bộ cùng Origin.
- [ ] Chạy AC-01–AC-24, SEC-01–SEC-07 và MOD-01–MOD-08 ở đúng tầng; ghi rõ pass/fail/not_run và bằng chứng, không chỉ chạy lại demo E2E.
- [ ] Kiểm restart API/Worker/DB, queue concurrent admission, cancel/finalize race, Scope revoke và file thiếu/hash sai trên stack đã đóng gói.
- [ ] Đo GET phân trang với 10.000 asset, API P95 và tài nguyên theo profile hai vCPU/8 GiB; tách tool/network latency khỏi API.
- [ ] Lưu scan lab có quyền, raw/hash/Provenance, source/version/route, runtime và report HTML/JSON; đối chiếu tiêu chí task wiki trước đóng.

Điều kiện done: người khác tái lập được luồng chuẩn trên máy đích, mọi điều kiện nghiệm thu trong phạm vi đã đạt. Nếu có ca chưa chạy/không đạt, giữ danh mục việc mở và chưa ghi MVP tích hợp hoàn thành.

## 4. Bằng chứng và cập nhật trạng thái

Mỗi WP khi triển khai cần nhật ký gồm revision nguồn, phiên bản môi trường/tool, command hoặc thao tác, expected/actual, kết quả, thời điểm UTC và đường dẫn log/ảnh/report đã loại secret. Đề xuất nơi lưu bằng chứng là `data/platform/verification/<WP-ID>/`; đây là quy ước dự kiến, chưa có nghĩa thư mục hoặc kết quả đã tồn tại. Không commit raw chứa dữ liệu nhạy cảm; tham chiếu artifact ID/hash khi dữ liệu nằm trong Store riêng.

| Mốc | Bằng chứng tối thiểu | Điều kiện chuyển |
| --- | --- | --- |
| todo thành doing | Nhận phạm vi và dependency có sẵn | Bắt đầu sửa implementation đúng gói |
| doing thành verify | Source/build và test liên quan | Có bản chạy để kiểm độc lập |
| verify thành done | Kết quả thực thi, đường dẫn bằng chứng và tiêu chí WP | Không còn điều kiện chặn trong phạm vi |
| Đóng task wiki | Bằng chứng đủ kết quả cần có của Txxx | Không suy từ trạng thái WP hoặc tài liệu |

Kế hoạch là nguồn theo dõi các WP; wiki là nguồn trạng thái yêu cầu/task/case của đồ án. Khi cập nhật wiki, dẫn tới bằng chứng WP tương ứng, không tạo một bộ số % hoàn thành khác từ số file Markdown.

## 5. Lộ trình sau MVP

Các mục dưới đây chưa đưa vào 26–42 ngày công và chưa phải thiết kế sẵn để code mọi module. Cần mở rộng SRS/API/DD cho từng mục trước triển khai, giữ khả năng ghép Plugin và tái sử dụng dữ liệu của MVP.

| Mục | Đầu ra tiếp theo | Dependency và giới hạn | Truy vết |
| --- | --- | --- | --- |
| POST-01: Diff | Chọn hai scan, added/retained/not_observed và điều kiện so sánh | Cần scan terminal bền vững; Scope/config/coverage không tương ứng phải cảnh báo, nguồn lỗi không chứng minh asset biến mất | R27, [T046](../../../OSINT-Wiki/08-tasks/T046.md) |
| POST-02: Benchmark | Run nhiều lần, manual baseline, runtime/overlap/unique và bảng số đo | Bắt buộc cho phần đánh giá đồ án; khóa phiên bản/profile/điều kiện; không tính precision/recall khi thiếu nhãn/ground truth | R31/R36/R37, [T048](../../../OSINT-Wiki/08-tasks/T048.md) |
| POST-03: Finding/review | Candidate/Finding, Admiralty Code, analyst review và lý do/bằng chứng | Cần contract/schema mới trước Adapter CS1/CS3; không nhét Finding vào hostname hoặc tự chấm A1 theo số nguồn | R35, [T044](../../../OSINT-Wiki/08-tasks/T044.md) |
| POST-04: Tiến độ đồ án | Tab liên kết requirement/task/case/evidence trong wiki | Tùy chọn; đọc nguồn trạng thái wiki thay vì tạo task độc lập trùng dữ liệu; không chặn MVP | Chưa có yêu cầu MVP bắt buộc |
| POST-05: Scheduler/cảnh báo | Lịch chạy có history, rule và kênh lab được cấu hình | Cần queue/recovery và kiểm ROE còn hiệu lực trước mỗi job; không tự gửi ra dịch vụ chưa cấu hình | R33/R34, [T045](../../../OSINT-Wiki/08-tasks/T045.md), [T047](../../../OSINT-Wiki/08-tasks/T047.md) |

Benchmark và Admiralty là việc cần hoàn thiện của đồ án, không bị loại vì nằm sau MVP. Mốc MVP Dashboard chỉ phục vụ lát cắt attack_surface/CS2; không tự hoàn thành CS1/CS3, số lượng công cụ toàn đề tài hoặc báo cáo nghiên cứu cuối.

## 6. Bước bắt đầu

**WP-00–WP-02 đã hoàn thành ở tầng demo/UI, contract/Gateway và persistence/queue.** Bước tiếp theo là **WP-03**: File Store bền vững, ProcessRunner/HttpTransport và kiểm chứng byte/hash/process. Sau đó WP-04 ghép API/Worker với DB. Các checkbox WP-03–WP-08 vẫn mở; chưa nghiệm thu hệ thống end-to-end với tool thật.
