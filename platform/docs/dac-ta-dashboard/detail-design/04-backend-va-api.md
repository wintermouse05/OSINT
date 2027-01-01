# DD-04 — Backend và API

[Mục lục Detail Design](README.md) · [API Contract v1](../04-api.md)

## 1. NestJS modules và dependency injection

Module NestJS tập hợp controller và provider của ứng dụng. Core vẫn dùng constructor/interface thuần; backend tạo instance Core bằng provider factory và injection token, không đưa decorator vào package Core hoặc Contracts. Cơ chế factory/token được mô tả trong [NestJS Custom Providers](https://docs.nestjs.com/fundamentals/custom-providers).

| Module | Controller/service | Dependency cấp qua token |
| --- | --- | --- |
| `ProjectsModule` | ProjectsController, ProjectService | PROJECT_REPOSITORY, CLOCK |
| `ScansModule` | ScansController, ScanApplicationService | SCAN_REPOSITORY, PIPELINE_COMPILER, REGISTRY_VIEW, CLOCK |
| `AssetsModule` | AssetsController, AssetQueryService | ASSET_QUERY_REPOSITORY |
| `ComparisonModule` | ComparisonController, ComparisonService | RESULT_QUERY_REPOSITORY, METRIC_CALCULATOR |
| `ReportsModule` | ReportsController, ReportService | REPORT_REPOSITORY, EVIDENCE_STORE, REPORT_RENDERER |
| `SystemModule` | ToolsController, HealthController, QueueController | READINESS_VIEW, DB_HEALTH, QUEUE_QUERY_REPOSITORY |
| `EvidenceModule` | ScanEventsController, EvidenceController | SCAN_EVENT_REPOSITORY, EVIDENCE_QUERY_REPOSITORY |
| `InfrastructureModule` | Adapter provider factories | pg Pool, FileStore; không export raw driver cho Plugin |

Application service không nhận Nest Request/Response. Controller chuyển DTO sang command, gọi service rồi map domain error. Repository trả domain model hoặc query DTO; không trả pg result nguyên dạng ra frontend.

## 2. Method của application service

| Method | Input | Output | Transaction |
| --- | --- | --- | --- |
| `createProject` | CreateProjectCommand | ProjectView | Validate rồi insert |
| `updateProject` | ID, UpdateProjectCommand có expected_scope_version từ body | ProjectView | DD-03 PATCH: khóa project, kiểm tra version/history/active scan |
| `createScan` | Project ID, request, idempotency key | ScanAccepted | DD-03 admission transaction |
| `cancelScan` | Scan ID | ScanView | Khóa scan, ghi intent hoặc cancelled |
| `listAssets` | Scan ID, filter đã parse | Page of AssetView | Snapshot đọc ngắn |
| `getComparison` | Scan ID | ComparisonView | Đọc run/nguồn cùng snapshot |
| `createReport` | Scan ID, key | ReportView | DD-06 file + DB publication |

GET không gọi readiness bằng CLI hoặc Internet. ReadinessView đọc descriptor đã load và file control an toàn do Worker cập nhật; `/health` kiểm tra DB riêng. File `runtime/control/worker-health.json` được ghi atomic mỗi năm giây, không chứa executable path hoặc secret. API mount control/raw read-only, report export có volume ghi riêng.

`createScan` validate cấu trúc request và tra idempotency key theo DD-03 trước admission checks. Key đã có với cùng payload trả 200 cùng scan cũ, kể cả Worker mất heartbeat, registry khác, Scope đổi hoặc queue đầy; khác payload trả IDEMPOTENCY_CONFLICT. Không đặt readiness/registry guard trước thao tác tra key, và Pipe chưa validate tham số theo Plugin hiện tại. Chỉ khi key chưa tồn tại mới kiểm tra control file quá 15 giây, registry revision và readiness để trả `503 WORKER_UNAVAILABLE` hoặc `409 REGISTRY_MISMATCH` nếu không đạt. DB không truy cập được để tra key vẫn trả `503 DB_UNAVAILABLE`. `/tools` có thể trả danh sách kèm unavailable để UI giải thích lý do.

Controller PATCH lấy expected_scope_version từ body, không tự suy từ row DB hoặc thay bằng version mới nhất. Service áp dụng quy tắc thay toàn bộ Scope, phân loại thu hẹp và tăng version trong DD-03; không cho đường cập nhật metadata ghi lại scope_json từ entity cũ. Khi có scan active, được thu hẹp Scope ngay, không gọi cancelScan ngầm; các thay đổi khác phải chờ terminal.

## 3. Request lifecycle

```mermaid
sequenceDiagram
    participant Client as Browser
    participant Guard as Host và Origin Guard
    participant Pipe as JSON Schema Pipe
    participant C as Controller
    participant A as Application Service
    participant R as Repository
    Client->>Guard: Request với JSON và header
    Guard->>Pipe: Origin/Host hợp lệ
    Pipe->>C: DTO đã validate và normalize
    C->>A: Command thuần
    A->>R: Transaction/query
    R-->>A: Domain result
    A-->>C: View hoặc DomainError
    C-->>Client: Response allowlist hoặc error envelope
```

`request_id` do server tạo, có thể đọc correlation ID đầu vào đã giới hạn độ dài nhưng không dùng nó làm quyền truy cập. Schema request/response thuộc API package; schema record thuộc Contracts. Response serialization theo allowlist không tự trả mọi trường trong entity.

## 4. Validation và error mapping

| Biên | Quy tắc | HTTP lỗi |
| --- | --- | --- |
| Body JSON | Object, giới hạn 64 KiB, không trường lạ | 400 JSON lỗi cú pháp; 413 quá lớn; 422 sai schema |
| UUID path/header | Parse UUID và idempotency key trước service | 422 sai path ID; 400 sai idempotency key |
| Query phân trang | Số nguyên dương; không dùng coercion nhận `1abc` | 400 INVALID_FILTER |
| Domain | Chuẩn hóa theo WEB-02–04; validate label 1–63 và tổng tối đa 253 | 422 VALIDATION_ERROR |
| PATCH project | Body có expected_scope_version integer dương; Scope đủ field, field lạ/null bị từ chối; service kiểm tra version trong transaction | 422 VALIDATION_ERROR; 409 SCOPE_VERSION_CHANGED |
| Tool và plan | Service kiểm tra registry whitelist, contract/version, action sau khi xác định đây là tạo scan mới | 409 readiness; 422 plan/schema |
| Tham số tool | Sau idempotency lookup, validate `tool_parameters` theo plan/schema Plugin nếu key chưa có | 422 VALIDATION_ERROR |
| Network boundary | Host/Origin/content type | 403 hoặc 415 |

Pipe/ExceptionFilter phải map lỗi validate theo hợp đồng v1, không mặc định mọi lỗi thành HTTP 400 theo cấu hình framework. DomainError giữ code ổn định; safe_message tiếng Việt chỉ để trình bày, frontend không phân nhánh bằng nội dung message.

Uncaught exception trả `500 INTERNAL_ERROR` và request ID. Structured log nội bộ có module, operation, scan/run/step ID, epoch, elapsed và error code. Không log body đầy đủ, argv chưa làm sạch, secret hoặc payload raw. Log có giới hạn dung lượng và quyền thư mục của người vận hành.

## 5. Query DTO

| Response | Trường cụ thể bổ sung |
| --- | --- |
| ToolView | ID/display_name/role, Plugin/API/binary version, input/output contract, parameter_schema/defaults, parameter_form, readiness/reason, registry_revision |
| ScanView | ID/project ID, status/phase, timestamps, cancel_requested_at, pipeline/version/hash, result_version, final_event_sequence, provisional, tool_runs, steps, progress, warnings, summary, report_capability |
| ToolRunView | ID/step/tool/role, status, versions, duration_ms, execution_duration_ms, counters, error_code/safe_message; không argv/env/raw |
| AssetView | ID/hostname, IP list, DNS/HTTP summaries, collector sources, quality và last_observed_at |
| AssetDetail | Observation và refs an toàn; raw path vật lý không xuất |
| ComparisonView | metric_schema_version, provisional, completeness, per-collector metrics, pairwise metrics, observed_assets_total, comparable_union, runtime |

ScanView summary có `source_complete`, `missing_collectors`, `truncated`, `observed_assets_total` và `coverage.dns/http` theo API Contract. Các counter `dns_checked`, `http_checked`, `http_responded` được giữ để chuyển tiếp, không dùng riêng chúng để xác định bước đã chạy. Progress gồm total_steps/terminal_steps, không có phần trăm dựa trên thời lượng giả định.

Nguồn trong AssetView có collector run ID/status để phần dữ liệu lấy trước lỗi được nhận diện. Khi DNS/HTTP không chạy, summary có `not_checked`, không gán bằng failed hoặc code 0.

## 6. Phân trang và bộ lọc

Repository dùng query có tham số và mapping sort cố định. IP filter kiểm tra kiểu `inet` trước query; HTTP filter xét mọi observation, không chỉ phần tử đầu. Source filter join asset_sources/tool_runs và giữ distinct asset, tránh nhân số dòng theo số nguồn.

Đếm total và đọc items trong một transaction read-only REPEATABLE READ ngắn để cùng HTTP response thấy một snapshot. Với scan active, response vẫn provisional và các request sau có thể thay đổi. Page vượt cuối trả items rỗng nhưng total đúng.

Query không lộ các asset của scan khác chỉ vì UUID được đoán đúng: luôn ràng buộc scan_id ở Repository. Tải report kiểm tra report/scan quan hệ và lookup file qua metadata server; không nhận path từ client.

## 7. Static frontend và API fallback

Fastify adapter phục vụ React build và API cùng Origin. Request `/api/v1/*` không match route phải trả JSON 404; không trả `index.html`. Route frontend như `/scans/<id>/assets` mới được fallback về SPA shell. Static root không chứa runtime/config/secret.

Lỗi kết nối DB khi API startup làm readiness không đạt; không tạo DB tạm hoặc chuyển sang lưu job trong RAM. API và Worker có thể restart độc lập, nhưng phải cùng contract/registry revision được build và kiểm chứng.

## 8. View mở rộng cho vận hành

Các view mở rộng dùng view_schema_version=1.1; metric_schema_version và record contract Core vẫn theo version riêng. WP-01 đã hiện thực [schema/type/validator HTTP](../../../../sources/contracts/http-schemas/README.md), public parameter projection và admission helper. Module backend và transaction thực thi còn chờ WP-02/04 trong [kế hoạch](../08-ke-hoach-trien-khai.md); bốn JSON Schema Core hiện có không thay thế schema DTO HTTP.

StepView lấy từng step từ plan_snapshot/step_state_json và run tương ứng, có status queued/running/succeeded/failed/cancelled/skipped, reason_code và timestamp/duration nullable. Step Core không có tool_run_id. Thiếu trạng thái persisted là lỗi tính nhất quán cần trả cảnh báo; UI hiển thị Chưa xác định, không tự suy succeeded. Khi mọi collector failed, merge skipped với lý do thiếu input hợp lệ; hủy trước merge cho merge cancelled. Không sửa những step đã succeeded trước lỗi hoặc hủy.

CoverageView đếm mỗi hostname một lần cho từng loại phép đo. `0 <= positive <= checked` khi positive khác null và `checked + blocked <= eligible`. Checked tính phép đo đã thử và có outcome cuối, gồm timeout/lỗi kết nối; blocked trước thao tác mạng đếm riêng, không gọi là đã probe. Completed chỉ khi đã xử lý hết eligible, checked + blocked bằng eligible và không còn input upstream thiếu; mọi đích bị chặn thì skipped với reason. Chưa có phép đo thì positive=null, kể cả eligible=0. Partial nói rõ phần đã thử và phần chưa xử lý. HTTP 403/404 vẫn positive; không có A/AAAA hoặc chưa được phép HTTP thì không tạo response giả. API tính coverage từ plan, trạng thái và observation cùng snapshot.

ComparisonView.runtime gồm `runs[]` có tool_run_id, step_id, tool_id, status, duration_ms, execution_duration_ms, completed và reason_code; `timing` có queue_wait_ms, scan_duration_ms, end_to_end_ms và timing_reason_code nullable. Completed chỉ run succeeded, output đầy đủ, không truncated. Số 0 đo được giữ nguyên, null chỉ thiếu phép đo. Đọc runtime và source metrics trong cùng snapshot; frontend không trừ timestamp để dựng số liệu khác. Biên phép đo ở [tài liệu 05](../05-so-sanh-va-bao-cao.md).

ScanView.report_capability có can_export, report_kind results/diagnostic nullable và reason_code. Đây là điều kiện dữ liệu: scan terminal có asset thì results; không có asset nhưng có run/event/evidence cuối thì diagnostic. Active hoặc không có dữ liệu đủ điều kiện thì can_export=false. Can_export không cam kết file vẫn còn hoặc đủ dung lượng; mỗi lần tạo report vẫn kiểm chứng evidence và giới hạn theo DD-06. Không dùng asset count ở client để chặn diagnostic report.

## 9. Truy vấn health, queue, event và evidence

HealthController tổng hợp kết quả DB, heartbeat/registry và StorageReadinessView, không gọi tool/provider để kiểm tra sống. Trả 200 khi ready; 503 với body chẩn đoán khi thiếu thành phần bắt buộc, giữ observed time/reason và không đổi status scan lịch sử. QueueQueryRepository lấy count/items cùng snapshot, một active và tối đa 10 queued theo admission lock DD-03. DB lỗi phải trả 503, không thay bằng danh sách rỗng.

ScanEventRepository chỉ append theo transaction chuyển trạng thái được cấp; query events đọc sequence lớn hơn cursor và allowlist filter. Sequence là bigint ở DB, chuỗi số thập phân ở JSON; không ép sang JavaScript number. Replay mutation không append event mới. Scope PATCH không giữ khóa project rồi khóa từng scan để ghi event; Worker quan sát version mới và ghi SCOPE_REVOKED theo DD-02/03.

EvidenceQueryRepository chỉ đọc metadata, verification_status và verification_checked_at; GET không mở/hash mọi file hoặc trả raw. Cache kiểm chứng có thể đổi sau terminal, nên query này không khóa cache theo result_version. Chỉ parse/export/reconciliation mới gọi EvidenceVerificationService, ghi trạng thái kiểm tra và verification event theo ngoại lệ DD-03. Báo cáo đã publish và source metrics không thay đổi vì lần kiểm tra sau.
