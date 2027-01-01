# Hợp đồng API

[Mục lục đặc tả](README.md)

Đây là API Contract cấp HTTP. Cách tổ chức controller/service, validation, DTO và error mapping ở [DD-04](detail-design/04-backend-va-api.md); transaction idempotency ở [DD-03](detail-design/03-database-va-transaction.md), publication báo cáo ở [DD-06](detail-design/06-artifact-va-bao-cao.md).

## 1. Quy ước

Base path là `/api/v1`. Browser, API và frontend dùng cùng Origin cục bộ. Request body dùng JSON; UUID định danh tài nguyên; thời gian trả UTC ISO 8601. API không nhận API key của provider, câu lệnh shell hoặc đường dẫn file từ người vận hành.

Request thay đổi trạng thái phải có Origin hợp lệ và `Content-Type: application/json`. Endpoint không có body vẫn gửi object rỗng khi dùng POST. Backend tạo `request_id` để tra lỗi; không trả stack trace hoặc biến môi trường.

WP-01 đã hiện thực [HTTP Contracts v1.1](../../../sources/contracts/http-schemas/README.md), gồm schema/type/validator và fixture. Đây là nguồn máy đọc được để triển khai API; chưa có HTTP server/Worker thật. Schema record Core vẫn v1.0. Consumer phải dùng cả structural và semantic validation theo hướng dẫn module, không chỉ kiểm JSON Schema độc lập.

GET không thực thi scan hoặc tạo báo cáo. Các endpoint tải file chỉ trả artifact đã được tạo qua POST. Mọi query sort/filter có allowlist; không đưa trực tiếp tên cột do người dùng nhập vào SQL.

## 2. Endpoint

| Method | Path | Kết quả |
| --- | --- | --- |
| GET | `/health` | Trạng thái API, DB và heartbeat Worker; không lộ cấu hình bí mật |
| GET | `/queue` | Snapshot running/cancelling và queued có phân trang; không dispatch job |
| GET | `/tools` | Registry, readiness, Plugin/API version, input/output contract, schema tham số và giới hạn capability |
| POST | `/projects` | `201`, tạo case và chuẩn hóa domain |
| GET | `/projects` | Danh sách project có phân trang |
| GET | `/projects/{project_id}` | Scope hiện tại, version và ROE reference |
| PATCH | `/projects/{project_id}` | `200`, ProjectView sau cập nhật; body bắt buộc có `expected_scope_version` |
| POST | `/projects/{project_id}/scans` | `202`, scan queued; yêu cầu Idempotency-Key |
| GET | `/projects/{project_id}/scans` | Lịch sử scan có phân trang và lọc status |
| GET | `/scans/{scan_id}` | Trạng thái, phase, progress, run, timestamp, cảnh báo và summary |
| GET | `/scans/{scan_id}/events` | Event allowlist theo sequence, lọc level/code và cursor |
| GET | `/scans/{scan_id}/evidence` | Metadata artifact và trạng thái ở lần kiểm tra gần nhất; không đọc/tải raw body |
| POST | `/scans/{scan_id}/cancel` | `202` nếu đang hủy, `200` nếu đã terminal |
| GET | `/scans/{scan_id}/assets` | Assets có bộ lọc và phân trang |
| GET | `/scans/{scan_id}/assets/{asset_id}` | Observation và Provenance của asset cùng scan |
| GET | `/scans/{scan_id}/comparison` | Metric và dữ liệu biểu đồ; có nhãn provisional nếu chưa terminal |
| POST | `/scans/{scan_id}/reports` | `201`, tạo snapshot và cặp HTML/JSON; yêu cầu Idempotency-Key |
| GET | `/scans/{scan_id}/reports` | Các snapshot report đã có |
| GET | `/reports/{report_id}` | Metadata, result version, hashes, sizes và download URLs |
| GET | `/reports/{report_id}/download?format=html` | Tải HTML dạng attachment; `format=json` để tải JSON |

## 3. Project

### 3.1. Tạo project

Ví dụ request có cấu trúc; domain ví dụ không phải quyền thực hiện truy vấn:

```json
{
  "name": "CS2 - Thu nghiem dashboard",
  "case_type": "attack_surface",
  "root_domain": "example.com",
  "roe_reference": "ROE-CS2-001",
  "confirmed_by": "operator",
  "scope": {
    "include_subdomains": true,
    "excluded_hostnames": [],
    "permitted_actions": ["passive_collection"],
    "permitted_private_cidrs": []
  }
}
```

Các action hợp lệ là `passive_collection`, `dns_resolution`, `http_probe`. HTTP enrichment yêu cầu cả quyền DNS và HTTP. IP/CIDR private không được bật ngầm bằng một boolean; cần danh sách cụ thể đã có trong ROE. Loopback, link-local, multicast và các mạng dịch vụ của stack bị cấm kể cả nhập vào danh sách này.

Response project bổ sung `id`, `scope_version=1`, `confirmed_at`, `created_at`, `updated_at` và `archived_at`. Tham chiếu ROE là dữ liệu quản lý được người vận hành xác nhận, không phải bằng chứng hệ thống đã xác minh chữ ký.

### 3.2. Cập nhật project

PATCH dùng `Content-Type: application/json`, version truyền trong body, không dùng If-Match. Trường bị bỏ qua giữ giá trị cũ; không dùng null để xóa. Chỉ nhận các trường trong bảng dưới; request phải có ít nhất một trường cập nhật ngoài version.

| Trường | Kiểu | Quy tắc |
| --- | --- | --- |
| `expected_scope_version` | Integer lớn hơn 0, bắt buộc | Version từ ProjectView mà người vận hành đã đọc |
| `name` | String | Trim, không rỗng, tối đa 200 ký tự |
| `root_domain`, `case_type` | String | Quy tắc như create; bất biến sau scan đầu tiên |
| `scope` | Object | Nếu có thì thay toàn bộ Scope; đủ bốn field như request create, không merge ngầm array/default |
| `roe_reference`, `confirmed_by` | String | Như create; thay Scope/root/ROE phải gửi người xác nhận |
| `archived` | Boolean, chỉ nhận true | Server đặt archived_at; không có thao tác khôi phục trong MVP |

Ví dụ thu hẹp Scope bằng cách loại một hostname, khi ProjectView đang có version 1 và chưa loại tên này:

```json
{
  "expected_scope_version": 1,
  "confirmed_by": "operator",
  "scope": {
    "include_subdomains": true,
    "excluded_hostnames": ["dev.example.com"],
    "permitted_actions": ["passive_collection"],
    "permitted_private_cidrs": []
  }
}
```

Sau khi có bất kỳ scan nào, đổi root domain hoặc case type trả `409 PROJECT_TARGET_IMMUTABLE`; tạo case mới nếu đổi mục tiêu. Scan active gồm queued/running/cancelling. Khi có scan active, chỉ cho phép Scope giữ nguyên hoặc thu hẹp, cùng trường confirmed_by để xác nhận; các trường khác phải giữ nguyên giá trị hiệu lực. Mở rộng quyền, thay metadata khác hoặc archive trả `409 PROJECT_HAS_ACTIVE_SCAN`. Có thể thu hẹp ngay, không bắt buộc hủy trước. Các thay đổi còn lại phải đợi mọi scan active terminal.

So sánh Scope sau canonicalize: không chuyển include_subdomains từ false sang true; excluded_hostnames mới phải chứa toàn bộ tên đã loại; permitted_actions mới là tập con của tập cũ, được phép rỗng để thu hồi mọi action. Mỗi CIDR mới phải nằm trong một CIDR cũ cùng address family, không mở rộng private network được phép. Thay đổi nhiều field phải thỏa tất cả điều kiện, không bù việc mở rộng field này bằng thu hẹp field khác. Worker kiểm tra quyền trước dispatch và poll trong run theo DD-02; request đã gửi không thể thu hồi.

Backend khóa row project, so expected_scope_version với version hiện tại trước khi áp dụng patch. Sai version trả `409 SCOPE_VERSION_CHANGED`, kèm `expected_scope_version` và `current_scope_version` trong error details; không ghi một phần. Thay đổi hiệu lực của Scope, root domain, ROE reference hoặc người xác nhận làm tăng scope_version đúng một lần, cập nhật confirmed_at/updated_at trong cùng transaction. Ví dụ trên trả ProjectView với version 2. Chỉ sửa name/archive không tăng scope_version; version này bảo vệ ngữ cảnh cấp quyền, không phải revision của mọi metadata. PATCH sau chuẩn hóa không có thay đổi hiệu lực trả 200 với version/timestamp cũ.

Client gặp conflict phải đọc ProjectView mới, hiển thị thay đổi và yêu cầu người vận hành xác nhận trước khi gửi lại; không tự thay expected_scope_version rồi ghi đè. Snapshot của scan/report đã có không thay đổi.

## 4. Tạo scan và idempotency

Header `Idempotency-Key` là UUID mới do client tạo cho một lần người dùng bấm chạy. Payload:

```json
{
  "collection_tool_ids": ["subfinder", "crtsh"],
  "tool_parameters": {},
  "enrichment": {"dns": false, "http": false},
  "expected_scope_version": 1,
  "retry_of_scan_id": null
}
```

Danh sách tool IDs không được trùng, phải thuộc registry và có role collection. Backend biên dịch template thành Pipeline plan, validate input/output contract và khóa version Plugin trước khi enqueue; không nhận executable hoặc DAG tùy ý từ frontend. Backend tính hash payload theo JSON canonical, snapshot Scope/plan và kiểm tra hàng đợi trong transaction. Unique idempotency key xử lý request đồng thời; không chỉ kiểm tra bằng biến nhớ trong API.

`tool_parameters` là object tùy chọn, mặc định rỗng, có key là tool ID thuộc plan. Giá trị chỉ chứa tham số an toàn đã được schema Plugin đăng ký. Backend ghép default từ profile/template rồi validate; thiếu trường bắt buộc hoặc có key lạ trả 422. Không nhận executable/config path, secret, target ngoài Scope hoặc cờ CLI tự do. Các giá trị đã resolve được khóa trong config/plan snapshot và tham gia request hash khi có trong request.

Khi key đã tồn tại với cùng payload, trả `200` và scan đã tạo, kể cả scan đã terminal. Payload khác trả `409 IDEMPOTENCY_CONFLICT`. Sau validation cấu trúc request, phải tra key trước kiểm tra Worker heartbeat, registry/readiness, Scope hiện tại hoặc queue capacity. Replay đã commit vẫn trả scan cũ khi Worker unavailable, tool đã gỡ, Scope đã đổi hoặc queue đầy; không dispatch thêm công việc. Chỉ request chưa có key trong DB mới qua admission checks. Nếu DB không truy cập được để tra key, trả `503 DB_UNAVAILABLE`; không suy đoán key chưa tồn tại.

Nếu lỗi xảy ra trước commit, client có thể gửi lại cùng key. Đổi Scope version phải được người vận hành xác nhận, không tự cập nhật rồi chạy khi nhận `409 SCOPE_VERSION_CHANGED`.

Response `202`:

```json
{
  "id": "5a7f45e4-bb0d-42ce-9699-34b02e512a90",
  "project_id": "82fb8145-2f7a-46cb-97db-57aa1b46f8eb",
  "status": "queued",
  "phase": "waiting",
  "created_at": "2026-12-05T08:00:00Z",
  "status_url": "/api/v1/scans/5a7f45e4-bb0d-42ce-9699-34b02e512a90"
}
```

## 5. Scan, assets và phân trang

Scan detail gồm `status`, `phase`, `scope_snapshot`, `pipeline_id`, `pipeline_version`, `plan_hash`, cấu hình không chứa secret, `tool_runs`, `steps`, `warnings`, `summary`, `result_version`, `final_event_sequence`, `report_capability`, `provisional` và các thời điểm. Tool run gồm ID, `step_id`, role, status, Plugin/binary/parser versions, duration, record counters, error code và thông báo đã làm sạch. Không nhúng stdout/stderr hoặc raw body vào response.

DTO HTTP mở rộng dùng `view_schema_version=1.1`; đây là version của view, không đổi bốn record contract Core v1.0. `steps[]` có step_id, kind plugin/core, tool_run_id nullable, status, reason_code, started_at/finished_at nullable và duration_ms nullable. UI không suy step succeeded từ scan terminal. `progress` có total_steps và terminal_steps, không có tỷ lệ ước lượng dựa trên thời gian.

Final_event_sequence là chuỗi số thập phân khi terminal, null khi active. Report_capability gồm can_export, report_kind results/diagnostic nullable và reason_code; backend tính theo điều kiện dữ liệu ở mục 6. Can_export không bỏ qua kiểm chứng file, dung lượng hoặc giới hạn render ở lần POST report mới.

`summary.coverage.dns/http` có `status`, `eligible`, `checked`, `blocked`, `positive` và `reason_code`. Status gồm not_requested/pending/running/completed/partial/failed/cancelled/skipped. Eligible/checked/blocked là số hostname, không phải số DNS query hay HTTP endpoint; positive là hostname có A/AAAA hoặc ít nhất một HTTP response. Checked chỉ tính hostname đã thử phép đo và có outcome cuối; blocked trước thao tác mạng đếm riêng. Positive null khi chưa có phép đo; 0 là kết quả đo hợp lệ. Các counter summary cũ được giữ cho mapping chuyển tiếp, nhưng không đủ để suy đã kiểm tra hay chưa. Ví dụ sau là fixture DTO, không phải kết quả thực nghiệm:

```json
{
  "view_schema_version": "1.1",
  "summary": {
    "coverage": {
      "dns": {"status": "completed", "eligible": 5, "checked": 5, "blocked": 0, "positive": 5, "reason_code": null},
      "http": {"status": "completed", "eligible": 5, "checked": 5, "blocked": 0, "positive": 0, "reason_code": null}
    }
  }
}
```

ToolRunView bổ sung `execution_duration_ms`; ComparisonView bổ sung runtime DTO theo DD-04 và định nghĩa phép đo tại tài liệu 05. Chưa đo hoặc chưa bắt đầu dùng null; run lỗi giữ duration có nhãn outcome, không đưa vào xếp hạng runtime hoàn thành.

Giao diện danh sách tool lấy tên, role, readiness và trường cấu hình an toàn từ registry. Chỉ render các loại tham số đã hỗ trợ; schema chứa secret hoặc widget chưa hỗ trợ khiến capability chưa sẵn sàng thay vì hiển thị form nhập tự do. Thêm collector trả cùng contract hostname không cần thêm route hoặc component riêng theo tên tool.

Assets query gồm `page`, `page_size`, `hostname`, `source_tool_id`, `ip`, `dns_outcome`, `http_status_code`, `sort`. Giá trị sort hợp lệ là `hostname` và `-hostname`; có ID làm tie-breaker. Bộ lọc HTTP xét bất kỳ HTTP observation nào khớp, không chỉ endpoint đầu tiên.

Envelope phân trang:

```json
{
  "items": [],
  "page": 1,
  "page_size": 50,
  "total": 0,
  "result_version": 1,
  "provisional": false
}
```

`page` bắt đầu từ 1; `page_size` tối đa 100. Trang vượt cuối trả danh sách rỗng với total đúng. Với scan đang chạy, kết quả có thể thay đổi giữa các request và được đánh dấu provisional; finalization giữ result version bất biến. Filter không làm thay đổi summary toàn scan.

Asset detail xác nhận `asset_id` thuộc `scan_id`; sai quan hệ trả `404`. IP, DNS, HTTP và nguồn có thể thiếu, nhưng phải thể hiện `not_checked`, lỗi hoặc dữ liệu một phần; không điền IP hoặc status code giả.

## 6. Báo cáo

POST report nhận object rỗng. Chỉ áp dụng scan terminal. Có asset thì report_kind=results; không có asset nhưng có run/event/evidence cuối thì report_kind=diagnostic, gồm cả failed/cancelled. Không dùng asset_count > 0 làm điều kiện chung. Không có dữ liệu cuối nào trả `422 NO_REPORT_DATA`. Report Builder kiểm tra evidence metadata, lấy snapshot dữ liệu, tạo JSON và HTML từ cùng model, ghi hai file rồi commit một bản ghi `reports`.

Idempotency key tuân thủ cùng nguyên tắc ở mục 4. Lỗi tạo HTML không được để lại report ready chỉ có JSON; file chưa publish được giữ cho đối chiếu cleanup. Lỗi export không đổi trạng thái thực thi scan.

Response `201` chứa report_id. Gateway đọc metadata theo ID để lấy scan_id, report_kind, result_version, created_at, URLs, SHA-256 và kích thước mỗi file. Danh sách/metadata report cũng có report_kind. Tải file trả `Content-Disposition: attachment`, MIME chính xác và `X-Content-Type-Options: nosniff`. Không có endpoint download theo đường dẫn tùy ý.

Ở wire contract WP-01, POST trả tối thiểu report_id để Gateway đọc metadata. ReportMetadataView có view_schema_version, id, scan_id, report_kind, result_version, created_at, snapshot_sha256 và files.html/json; mỗi file có sha256, byte_size và url. URL là route download cùng API/đúng report ID/format, không physical path. JSON attachment có wrapper model/snapshot_sha256; model gồm view_schema_version, report_id, report_kind, data_mode, created_at, scan, assets, comparison và limitations. Hai loại report dùng cùng shape. HTTP Gateway kiểm các quan hệ metadata/model; kiểm hash byte và publication vẫn phải thực hiện ở server theo DD-06.

## 7. Lỗi

```json
{
  "error": {
    "code": "TOOL_NOT_READY",
    "message": "Công cụ được chọn chưa sẵn sàng trên Worker.",
    "details": [{"field": "collection_tool_ids", "tool_id": "subfinder"}],
    "request_id": "req-0001"
  }
}
```

| HTTP | Mã lỗi điển hình | Cách xử lý UI |
| --- | --- | --- |
| `400` | `INVALID_FILTER`, `INVALID_IDEMPOTENCY_KEY` | Chỉ ra tham số cần sửa |
| `403` | `ACTION_NOT_PERMITTED`, `INVALID_ORIGIN` | Không tự gửi lại hoặc mở quyền |
| `404` | `PROJECT_NOT_FOUND`, `SCAN_NOT_FOUND`, `REPORT_NOT_FOUND` | Hiển thị tài nguyên không tồn tại |
| `409` | `SCOPE_VERSION_CHANGED`, `TOOL_NOT_READY`, `SCAN_NOT_TERMINAL`, `IDEMPOTENCY_CONFLICT`, `EVIDENCE_UNAVAILABLE`, `EVIDENCE_HASH_MISMATCH` | Giữ form, nêu lý do và cho người vận hành quyết định |
| `415` | `UNSUPPORTED_MEDIA_TYPE` | Không gửi form hoặc body khác JSON |
| `422` | `VALIDATION_ERROR`, `REPORT_TOO_LARGE`, `NO_REPORT_DATA` | Gắn lỗi trường hoặc hiển thị giới hạn báo cáo; không cắt dữ liệu âm thầm |
| `429` | `QUEUE_FULL` | Giữ cấu hình và hiển thị giới hạn hàng đợi |
| `503` | `DB_UNAVAILABLE`, `WORKER_UNAVAILABLE`, `STORAGE_LOW` | Không tạo scan mất khả năng thực thi; trả thời gian thử lại nếu biết |
| `500` | `EXPORT_FAILED`, `INTERNAL_ERROR` | Hiển thị request ID; không lộ stack trace |

Preflight readiness không bảo đảm provider luôn truy cập được sau đó. Lỗi runtime được lưu vào tool run, không biến một request tạo scan đã trả `202` thành một HTTP response lỗi đến muộn.

Plan không ghép được trả `422 PIPELINE_CONTRACT_MISMATCH` hoặc `422 INVALID_PIPELINE`. Version Plugin mất sau enqueue được lưu là lỗi run `PLUGIN_VERSION_UNAVAILABLE`, không tự resolve sang bản mới. Quy tắc ghép và skip nhánh ở [tài liệu 07](07-plugin-va-pipeline.md).

## 8. Health, queue, events và evidence

`GET /health` trả status ready/degraded/unavailable, checked_at và từng component API/DB/Worker/storage có status, reason_code, checked_at. Worker bổ sung heartbeat_at, age_ms và registry_match; storage có free_bytes và minimum_free_bytes. Không trả credential, executable/config path hoặc provider secret. API/DB/Worker/storage đủ nhận job mới trả 200 ready; thiếu điều kiện bắt buộc trả 503 cùng JSON chẩn đoán, không bỏ body. UI phải đọc được body ở cả 200/503. CPU/RAM profiling thuộc benchmark sau MVP, không thêm dịch vụ telemetry vào stack.

`GET /queue?page=1&page_size=50` dùng page_size tối đa 100, status chỉ queued/running/cancelling; filter project_id tùy chọn. Response có items, total, page, page_size, queued_count, active_count, queue_capacity=10 và observed_at. Items chứa scan/project ID, tên đã snapshot, root domain, Scope version, status và created_at/started_at; thứ tự created_at,id. Count và items đọc cùng snapshot. DB lỗi trả 503 DB_UNAVAILABLE, không trả tập rỗng giả. Replay createScan vẫn tra key trước readiness/capacity.

`GET /scans/{scan_id}/events?after_sequence=0&limit=50` có limit tối đa 100; lọc level=info/warning/error và code theo allowlist. Sequence truyền dưới dạng chuỗi số thập phân để không mất độ chính xác bigint. Response có items, next_after_sequence nullable và observed_at; sắp sequence tăng dần, cursor là sequence cuối đã trả, null nếu không có item. Event gồm id, sequence, occurred_at, event_class execution/verification, code, level, step_id/tool_run_id nullable, safe_message và data allowlist. Không có raw/log download. Replay mutation không tạo event chuyển trạng thái mới.

`GET /scans/{scan_id}/evidence` dùng phân trang page/page_size như assets. Item gồm artifact_id, producer_step_id, tool_run_id nullable, class/kind, byte_size, expected_sha256, complete/truncated, verification_status và verification_checked_at nullable. Verification status là not_checked/verified/missing/hash_mismatch/io_error; đây là trạng thái ở lần kiểm tra gần nhất, không phải phép kiểm hash mới trên mỗi GET. Store cập nhật cache khi parse/export/reconciliation theo DD-06. GET không nhận path hoặc kích hoạt CLI. Report mới vẫn phải mở và kiểm hash lại, không tin cache này để bỏ qua verification.
