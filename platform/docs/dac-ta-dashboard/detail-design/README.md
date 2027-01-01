# Detail Design — OSINT Dashboard

[Đặc tả tổng thể](../README.md)

**Phiên bản:** 0.6 · **Ngày:** 12/12/2026 · **Trạng thái:** Bổ sung thiết kế vận hành và kế hoạch triển khai; Contracts/Core và giao diện có kiểm thử giả lập ngày 06/12/2026, API/Worker tích hợp chưa nghiệm thu.

## 1. Vị trí trong bộ tài liệu

| Loại tài liệu | Nguồn | Câu hỏi được giải quyết |
| --- | --- | --- |
| SRS | [Yêu cầu WEB-01–WEB-40](../01-yeu-cau.md) | Hệ thống phải thực hiện và giới hạn điều gì |
| HLD | [Kiến trúc](../03-kien-truc-va-du-lieu.md), [Plugin/Pipeline](../07-plugin-va-pipeline.md) | Các thành phần và ranh giới phụ thuộc |
| API Contract | [API v1](../04-api.md) | Endpoint, payload và lỗi ở biên HTTP |
| Detail Design | Các tài liệu trong thư mục này | Interface, thuật toán, transaction, dữ liệu và đường xử lý lỗi |
| Verification Plan | [Nghiệm thu](../06-an-toan-va-nghiem-thu.md), DD-07 | Các phép kiểm chứng trước khi đóng task |
| Implementation Plan | [WP-00–WP-08](../08-ke-hoach-trien-khai.md) | Gói việc, thứ tự, dependency, trạng thái và bằng chứng hoàn thành |

Detail Design cụ thể hóa HLD, không tự mở rộng tính năng sang CS1/CS3, nhiều người dùng hoặc triển khai Internet. Nếu thiết kế khác yêu cầu cấp trên, phải ghi quyết định và cập nhật nguồn liên quan trước khi dùng làm đầu vào triển khai.

## 2. Danh mục

| Mã | Tài liệu | Phạm vi |
| --- | --- | --- |
| DD-01 | [Contracts và Plugin](01-contracts-va-plugin.md) | Type, schema, port, registry và thêm tool |
| DD-02 | [Pipeline và Worker](02-pipeline-va-worker.md) | Compile, scheduling, quyền chạy, cancel và recovery |
| DD-03 | [Database và transaction](03-database-va-transaction.md) | Data dictionary, khóa, index và commit |
| DD-04 | [Backend và API](04-backend-va-api.md) | NestJS modules, DI, service và request lifecycle |
| DD-05 | [Frontend](05-frontend.md) | Route, component, server state và tương tác |
| DD-06 | [Artifact và báo cáo](06-artifact-va-bao-cao.md) | File lifecycle, Provenance, snapshot và export |
| DD-07 | [Triển khai và kiểm chứng](07-trien-khai-va-kiem-chung.md) | Process, cấu hình, traceability và design review |

[Schemas](schemas/README.md) chứa hợp đồng JSON có thể kiểm tra bằng máy. Schema có thể kiểm tra định dạng nhưng không thay kiểm tra quyền, Scope, DAG hoặc cùng scan.

## 3. Quyết định thiết kế

Tech stack đã được người dùng chọn: Node.js/TypeScript, NestJS dùng Fastify adapter, React, PostgreSQL, pnpm workspace và Docker Compose. Các quyết định bên dưới là chi tiết hóa của bản thiết kế, chưa phải thư viện đã được cài hoặc benchmark đã đạt.

| ID | Quyết định | Lý do và đánh đổi |
| --- | --- | --- |
| DD-ADR-01 | Core và Plugin TypeScript thuần; NestJS chỉ ở backend | Dễ kiểm thử/thay transport; cần kiểm tra dependency trong build |
| DD-ADR-02 | Driver PostgreSQL `pg`, Repository riêng, migration SQL có version | Transaction/khóa tường minh; nhóm chịu trách nhiệm mapper và migration |
| DD-ADR-03 | Vite build React SPA; React Router và TanStack Query quản lý route/server state | Tách build, route và dữ liệu API; cần kiểm tra compatibility và invalidation |
| DD-ADR-04 | JSON Schema Draft 2020-12 là hợp đồng runtime; validator Ajv | Tool/API output được kiểm tra lúc chạy; type TypeScript cần khớp schema qua fixture |
| DD-ADR-05 | Worker Linux riêng, một scan active, không retry mạng tự động | Kiểm soát process và tái lập; chưa tối ưu nhiều Worker |
| DD-ADR-06 | File Store bất biến, raw/derived/report tách riêng | Truy vết rõ; cần xử lý trường hợp file và DB chưa commit cùng nhau |
| DD-ADR-07 | scan_events append-only cùng transaction; cache verification riêng với kết quả cuối | Timeline bền vững và report tái lập; thêm một bảng, khóa/cursor và ngoại lệ cache sau terminal cần kiểm thử |

Phiên bản package sẽ được khóa khi khởi tạo source sau bước kiểm tra tương thích. Bản này không chọn thêm UI kit, ORM, Redis hoặc dịch vụ hàng đợi.

## 4. Quy tắc tham chiếu

DD-01 định nghĩa contract. DD-02 quyết định trạng thái/thuật toán. DD-03 quyết định tên trường, nullability, khóa và transaction. DD-04 ánh xạ chúng ra API. DD-05 dùng API đã đặc tả, không tạo một bộ quy tắc nghiệp vụ riêng ở trình duyệt. DD-06 quyết định artifact/report. DD-07 nối thiết kế với ca kiểm chứng.

Các đoạn TypeScript/SQL/JSON là thiết kế giao diện và ví dụ, không được ghi nhận là mã nguồn ứng dụng đã triển khai. Số liệu fixture không phải kết quả thực nghiệm.

## 5. Cập nhật sau review

| Điểm review | Thiết kế đã cập nhật | Kiểm chứng |
| --- | --- | --- |
| DNS values chưa phân biệt loại record | Schema A/AAAA/CNAME và guard trước projection trong DD-01/02 | Bổ sung hai fixture hợp lệ và sáu fixture sai; projection cần kiểm thử khi có source |
| Execute thiếu port đọc input/gọi HTTP | InputReader và HttpTransport trong DD-01, đồng bộ HLD và Worker | Contract test dùng port giả và kiểm tra ref/operation không được cấp theo DD-07 |
| Claim yêu cầu owner chưa được cấp | Claim nhận WorkerSession; trả ClaimedScan cùng WorkerOwner sau commit trong DD-01/02/03 | Kiểm tra claim rỗng, rollback và owner sai khi có Repository |
| Dữ liệu active chưa có refetch | Poll trang Assets/detail/Comparison dù result version null; đọc lại snapshot khi terminal trong DD-05 | Fixture active thay đổi, tab ẩn và response provisional tới muộn theo DD-07 |
| Quy tắc thu hồi Scope không thống nhất | SRS/API/DD-03/04/05 cho thu hẹp ngay khi active; thay đổi khác/archive chờ terminal | SEC-07 và ca API/DB/UI theo DD-07; chưa chạy runtime |
| Readiness có thể chặn replay đã commit | API/DD-03/04 tra key trước heartbeat/registry/Scope/queue checks | AC-04 và replay khi readiness thay đổi; DB không tra được key vẫn trả 503 |
| PATCH thiếu version ở biên HTTP | API định nghĩa expected_scope_version trong body, Scope replacement và conflict; DD-03 quy định khóa/version, DD-05 giữ draft | Hai PATCH cùng version, no-op, metadata riêng và UI conflict theo DD-07 |
| Step/coverage chưa phản ánh trạng thái thật | DD-02/04/05: step status, coverage checked/blocked/positive, 0/null và reason | AC-17–18; WP-00/01/04/05 |
| Thiếu tham số và vận hành từ UI | DD-01/03/04/05: safe form, health/queue, persistent event/cursor và runtime | AC-19–22; WP-01–05 |
| Không asset chưa có diagnostic/evidence history | DD-03/04/05/06: report_kind, final event cursor và verification cache/event | AC-23–24; WP-03/05/07 |

Các cập nhật ở mục này sửa hợp đồng thiết kế, không tự chứng minh hành vi runtime. Phạm vi đã triển khai được ghi ở mục 6/7; kiểm thử DB và UI nối API thật vẫn chờ triển khai, không chuyển toàn bộ task phần mềm sang hoàn thành.

## 6. Mốc Contracts/Core

Mã nguồn tại [sources/](../../../../sources/README.md) đã có tám package trong pnpm workspace, runtime validation, compiler, collection executor, merge/metric, hai Plugin mock và adapter bộ nhớ. TypeScript build, kiểm tra dependency và 59 test case đã đạt ngày 06/12/2026; chi tiết phạm vi và hướng dẫn tái lập nằm trong README nguồn.

Đã kiểm chứng các port đọc input/parse raw bằng Store trong bộ nhớ, lỗi nguồn/parser, partial, hash mismatch, Scope hostname và khả năng thêm collector cùng contract ở Core. Chưa kiểm chứng MOD-01 với API thật, transaction PostgreSQL, HTTP guard hoặc tool thật. Backend hiện là skeleton; ScanRepository và HttpTransport mạng chưa có implementation. Kết quả này không đóng các task MVP hoặc case study.

## 7. Mốc giao diện demo

[Dashboard React](../../../../sources/frontend/README.md) đã có route, tạo/sửa/archive project, cấu hình/theo dõi/hủy scan, assets/provenance, comparison và snapshot HTML/JSON. TanStack Query quản lý polling/cache; client gọi DashboardGateway với adapter demo riêng và đường gọi HTTP chuẩn bị cho mốc API.

Vite production build, bảy test E2E Chrome và 59 test Core/Contracts đã đạt ngày 06/12/2026. E2E gồm responsive mobile, deep link, active data, cancel, Scope conflict hai tab và download. Dữ liệu demo lưu trên trình duyệt; chưa có PostgreSQL hoặc scan mạng thật. Phép kiểm chứng không đóng AC/SEC/MOD cho hệ thống tích hợp.

## 8. Mốc WP-00

Ngày 12/12/2026 đã bổ sung ViewModel step/coverage/report_capability và sửa UI theo trạng thái từng step. Bản demo giữ 0/null, phân biệt blocked và tạo diagnostic không asset, gồm queued cancel chưa chạy công cụ. Dữ liệu cũ thiếu field hiển thị Chưa xác định; không reset localStorage hoặc sửa report model cũ.

TypeScript/Vite build, dependency/schema checks, bộ Core và 15 E2E Chrome đạt, gồm tám ca mới cho AC-17/18 và phần UI của AC-23. [Bằng chứng WP00](../../../../data/platform/verification/WP00/README.md) giữ kết quả và ảnh mobile. Machine schema HTTP v1.1, API/DB/Worker/tool và evidence verification vẫn chờ các WP tiếp theo; không chuyển các task wiki thành hoàn thành.

## 9. Mốc WP-01

Ngày 12/12/2026 đã có HTTP Contracts v1.1, public parameter schema/default projection và resolver. HTTP Gateway validate view/error envelope, đọc health 503 có body chẩn đoán và giữ cursor dạng chuỗi; demo mới theo wire contract, dữ liệu cũ vẫn legacy. Root record schema Core v1.0 giữ nguyên. TypeScript/Vite build, 125 test Node và 23 E2E Chrome đạt; [bằng chứng WP01](../../../../data/platform/verification/WP01/README.md) chỉ xác nhận contract/Gateway và fixture intercept. API/DB/Worker thật, transaction admission và form tham số đầy đủ vẫn cần các WP tiếp theo.

## 10. Mốc WP-02

Ngày 12/12/2026 đã có migration tám bảng và các Repository/query PostgreSQL cho project, scan/run, kết quả/source, evidence/event, queue và metadata report. 28/28 integration test trên PostgreSQL 16.16 thật và 125/125 unit/contract test đạt; TypeScript/Vite build, dependency/schema checks đạt. [Bằng chứng WP02](../../../../data/platform/verification/WP02/README.md) phân biệt DB transaction với kiểm file/network. Worker lease ghi trên chính connection giữ lock, hỗ trợ owner/epoch/recovery và rollback khi connection chết. API server, tiến trình Worker, File Store/Runner và tool thật vẫn chờ WP-03–WP-08.
