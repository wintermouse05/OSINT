# Kiến trúc và hợp đồng dữ liệu

[Mục lục đặc tả](README.md)

Tài liệu này là HLD. Interface và thuật toán cụ thể ở [DD-01](detail-design/01-contracts-va-plugin.md), [DD-02](detail-design/02-pipeline-va-worker.md); data dictionary/nullability/transaction ở [DD-03](detail-design/03-database-va-transaction.md). Các trường bổ sung như `run_epoch`, idempotency report và step state được cụ thể hóa tại DD-03.

## 1. Thành phần

**Router:** Backend dùng NestJS với Fastify adapter theo stack đã được xác nhận ngày 06/12/2026. Controller và module ứng dụng kiểm tra request/Scope, gọi application service và trả dữ liệu cho UI. Router không chạy CLI trong request handler. NestJS/Fastify không phải dependency của Core hoặc Plugin.

**Orchestrator và Worker:** Orchestrator thực thi Pipeline plan có kiểu dữ liệu và dependencies đã khóa, không viết luồng riêng theo tên tool. Một Worker riêng nhận scan queued từ DB, lắp các port Repository/Store/Runner và thực thi. Tách Worker giúp API tiếp tục phục vụ lịch sử khi công cụ chờ nguồn mạng.

**BasePlugin:** Hợp đồng chung cho Adapter. Package Contracts trong [sources](../../../sources/README.md) đã có interface và các port, dùng với hai collector mock; Runner mạng, Repository PostgreSQL và tool thật vẫn cần hiện thực. Giao diện dưới đây mô tả kiến trúc đích, không chứng minh mọi implementation đã có. [Tài liệu 07](07-plugin-va-pipeline.md) quy định ranh giới dependency, manifest, port và contract ghép step.

**Raw Store, Normalizer và Deduplicator:** Raw Store lưu byte đã thu trước khi parse. Normalizer chuyển dữ liệu về schema và kiểm tra Scope. Deduplicator gộp hostname, giữ mọi liên kết nguồn thay vì chỉ giữ record đầu.

**PostgreSQL và Dashboard:** PostgreSQL lưu trạng thái thực thi, kết quả có cấu trúc và tham chiếu artifact. Dashboard chỉ dùng API, không đọc trực tiếp thư mục raw hoặc kết nối database.

**Operations và Evidence Verification:** Query service đọc health/queue, event và metadata evidence; không kích hoạt scan trên GET. Worker/application service lưu event cùng transaction chuyển trạng thái. EvidenceVerificationService kiểm file qua Store khi parse/export/reconciliation và lưu kết quả kiểm chứng riêng với kết quả thực nghiệm.

```mermaid
graph LR
    UI[React Dashboard] --> Router[NestJS và Fastify Adapter]
    Router --> DB[PostgreSQL]
    DB --> Worker[Worker và Orchestrator]
    Worker --> Plugin[BasePlugin và Adapter]
    Plugin --> Raw[Raw Store]
    Raw --> Normalizer[Normalizer và Scope Guard]
    Normalizer --> Dedup[Deduplicator]
    Dedup --> DB
    Worker --> Probe[DNS và HTTP Enrichment]
    Probe --> Raw
    Router --> Report[Report Builder]
    Report --> DB
```

Admiralty Engine chưa nằm trên đường xử lý MVP. Trường confidence không được tự điền A1 hoặc B2 chỉ vì kết quả xuất hiện từ nhiều nguồn.

Các module Project, Scan, Asset và Report của NestJS dùng provider hoặc factory để cấp các port cho application service. Decorator, injection token và cấu hình Fastify chỉ nằm ở tầng backend/lắp ráp; Core và BasePlugin dùng hợp đồng TypeScript thuần. Worker chạy như tiến trình Node.js riêng, không khởi động HTTP server NestJS để thực thi một Pipeline.

## 2. Pipeline

| Giai đoạn | Input | Process | Output |
| --- | --- | --- | --- |
| Tiếp nhận | Case, tool IDs, enrichment | Validate, preflight, snapshot | Scan queued |
| Collection | Snapshot và cấu hình Worker | Chạy lần lượt Subfinder và CT Adapter | Raw stream và tool metadata |
| Chuẩn hóa | Raw đã đóng/hash | Parse, chuẩn hostname, lọc Scope | Record hợp lệ và record bị loại có lý do |
| Gộp trùng | Record chuẩn hóa | Upsert theo scan/hostname, gắn nguồn | Assets và asset_sources |
| Enrichment | Union hostname được phép | DNS, guard đích, HTTP nếu được bật | DNS/HTTP observations và raw tương ứng |
| Finalization | Trạng thái run và artifact | Kiểm tra nhất quán, tính metric | Kết quả scan bất biến |

Các tên công cụ trong bảng là các gói MVP ban đầu. Compiler tạo plan từ lựa chọn người dùng và template backend; engine không phụ thuộc cố định vào Subfinder hoặc crt.sh. DNS/HTTP cũng được đóng gói theo contract Plugin; Core merge và persistence projection giữ độc lập với tool.

MVP parse sau khi mỗi run đóng raw. Khi run lỗi giữa chừng, parser chỉ giữ record hoàn chỉnh đọc được, gắn `data_quality=partial`; không biến output dở thành tập so sánh thành công.

## 3. Hợp đồng BasePlugin

| Thành phần hợp đồng | Dữ liệu | Quy tắc |
| --- | --- | --- |
| `descriptor` | `tool_id`, role, input/output contract, Plugin/API version, schema tham số | Registry backend quyết định; UI không bổ sung executable |
| `preflight` | Trạng thái executable/configuration/capability | Không dùng request thu thập thật làm phép kiểm tra readiness |
| `execute` | ScanContext, input refs, InputReader, ToolRunner, HttpTransport, RawSink, CancellationToken | Đọc input qua port; ghi raw trong quá trình chạy, timeout/cancel có đường thoát |
| `normalize` | ArtifactRef và input metadata | Parse format riêng thành record theo contract; Core canonicalize và kiểm tra Scope, không gọi mạng |
| `execution_result` | Tool status, exit code, thời lượng, artifact và cảnh báo | Lỗi là kết quả rõ ràng; không trả danh sách rỗng giả thành công |

`ScanContext` có `scan_id`, `tool_run_id`, root domain, Scope snapshot, cấu hình không chứa secret và deadline. Worker quản lý thư mục thực thi; Plugin truy cập input/raw qua port, không tự mở đường dẫn trong Store. Secret được nạp tại Worker, không serialize vào ScanContext lưu DB hoặc argv ghi log.

Ví dụ rút gọn nội dung record, không phải một payload đầy đủ để validate hoặc dữ liệu thực nghiệm. Envelope và EvidenceRef đầy đủ nằm trong [schema records](detail-design/schemas/records.schema.json):

```json
{
  "schema_version": "1.0",
  "hostname": "api.example.com",
  "tool_id": "crtsh",
  "source_name": "crt.sh",
  "observed_at": "2026-12-05T08:00:00Z",
  "raw_result_id": "8f006397-a7c2-4dd4-ae8b-3bd161765ae5",
  "raw_pointer": {"record_index": 4, "field": "name_value"},
  "data_quality": "complete"
}
```

`observed_at` là lúc thu record; thời gian chứng chỉ nằm trong field riêng nếu nguồn cung cấp. Không dùng ngày chứng chỉ để thay ngày scan.

## 4. Mô hình quan hệ

```mermaid
erDiagram
    projects ||--o{ scans : contains
    scans ||--o{ tool_runs : executes
    scans ||--o{ assets : discovers
    scans ||--o{ raw_results : stores
    tool_runs ||--o{ raw_results : produces
    assets ||--o{ asset_sources : attributes
    tool_runs ||--o{ asset_sources : discovers
    scans ||--o{ reports : exports
    scans ||--o{ scan_events : records
    tool_runs o|--o{ scan_events : relates
```

Giữ sáu bảng được S06 nêu, bổ sung reports quản lý snapshot HTML/JSON và scan_events lưu timeline; tổng tám bảng nghiệp vụ. Schema chi tiết và ngoại lệ ghi sau terminal ở DD-03, chưa phải migration đã chạy.

| Bảng | Khóa và trường chính | Ràng buộc |
| --- | --- | --- |
| `projects` | UUID, name, case_type, root_domain, scope_json, scope_version, roe_reference, confirmed_by, confirmed_at, archived_at | Tên/domain có validate; `case_type=attack_surface` trong MVP |
| `scans` | UUID, project_id, retry_of_scan_id, idempotency_key, payload_hash, scope_snapshot, config_snapshot, pipeline_id/version, plan_snapshot/hash, step_state_json, registry_revision, status, phase, worker_session_id, heartbeat_at, created/started/finished/cancel timestamps, duration_ms, result_version | Unique idempotency key; snapshot bất biến; check enum và thời điểm |
| `tool_runs` | UUID, scan_id, step_id, tool_id, role, Plugin/API/contract versions, input_refs, binary_version, adapter_version, parser_version, status, argv_redacted, provider_set, config_fingerprint, exit_code, error_code, warning_json, timestamps, duration_ms, counters | Unique scan/step_id; MVP vẫn một run mỗi tool ID; không lưu secret trong argv/config |
| `assets` | UUID, scan_id, hostname, ip_addresses, dns_observations, http_observations, first_observed_at, last_observed_at | Unique `scan_id, hostname`; IP lưu kiểu `inet[]`, không chuỗi ghép dấu phẩy |
| `asset_sources` | UUID, asset_id, tool_run_id, evidence_refs, observed_at | Unique `asset_id, tool_run_id`; refs trỏ raw cùng scan và chứa vị trí record |
| `raw_results` | UUID, scan_id, tool_run_id, producer_step_id, artifact_class, kind, relative_path, byte_size, sha256, captured_at, complete, truncated | Artifact đóng mới có hash; tool_run_id có thể null cho step Core; đường dẫn do server tạo, không lấy từ request |
| `reports` | UUID, scan_id, result_version, metric_schema_version, metadata_snapshot, html/json paths, hashes, sizes, created_at | Chỉ xuất scan terminal; mỗi report giữ nguyên cặp HTML/JSON đã tạo |
| `scan_events` | UUID, scan_id, sequence, event_key, event_class, step/run, code, level, safe_message, data_json, occurred_at | Append-only, unique scan/event_key, sequence bigint truyền JSON dạng chuỗi; data allowlist |

Scans bổ sung final_event_sequence để đóng tập execution event. Tool_runs bổ sung execution_duration_ms bên cạnh elapsed duration_ms. Reports có report_kind results/diagnostic. Raw_results bổ sung verification_status/verification_checked_at, chỉ là cache lần kiểm chứng gần nhất; metadata hash/size/path gốc vẫn bất biến. Các field mới là thiết kế ngày 12/12/2026, không thay bốn record contract Core v1.0.

`scope_json` chứa root domain, include_subdomains, excluded_hostnames, permitted_actions, permitted_private_cidrs và quyền còn hiệu lực. Snapshot tại scan lưu cùng các thông tin đó để tái lập. Khi bắt đầu run hoặc chuẩn bị truy cập đích, Worker kiểm tra thêm project đã bị thu hồi quyền hay chưa.

`asset_sources.evidence_refs` là mảng gồm raw ID và vị trí record. Nhiều record trùng từ cùng Adapter được giữ trong refs, nhưng contribution vẫn đếm một hostname. DB hoặc tầng ghi dữ liệu phải kiểm tra asset, tool run và raw thuộc cùng scan.

`step_state_json` lưu trạng thái các step trong plan, gồm cả thao tác Core merge không có tool run. Tool run chỉ biểu diễn thực thi Plugin để metric không tính Core merge thành công cụ OSINT. Snapshot plan bất biến, còn step state được cập nhật có kiểm soát khi chạy.

EvidenceStore lưu raw và artifact dẫn xuất ở nhánh thư mục riêng. `artifact_class` phân biệt `raw` với `derived`; normalized output và merged hostname set là derived, không được gọi là raw gốc. Artifact của Core có `producer_step_id` và không có `tool_run_id`. Provenance của từng hostname vẫn trỏ tới record raw của collector, không chỉ trỏ file union dẫn xuất.

## 5. Quan sát DNS/HTTP

MVP dùng JSONB có schema version cho observations, không dùng object tùy ý do frontend gửi. Khi quy mô tăng cần migration riêng; hiện tại mỗi observation vẫn có schema và evidence reference cụ thể.

| Observation | Trường bắt buộc | Ý nghĩa |
| --- | --- | --- |
| DNS | `record_type`, `query_name`, `outcome`, `values`, `queried_at`, `resolver_id`, `tool_run_id`, `raw_result_id` | A/AAAA/CNAME; TTL nếu có; outcome gồm `resolved`, `nxdomain`, `no_data`, `timeout`, `error`, `blocked` |
| HTTP | `url`, `connected_ip`, `outcome`, `status_code`, `title`, `technologies`, `redirect_location`, `observed_at`, `tool_run_id`, `raw_result_id` | Chỉ status code khi có response; URL/Location được làm sạch query nhạy cảm trước đưa lên UI |

Không có run DNS/HTTP nghĩa là `not_checked` ở API, không tạo observation giả. HTTP outcome gồm `responded`, `timeout`, `tls_error`, `connection_error`, `blocked`. Khi quan sát một endpoint, không suy mọi IP của hostname đều đã được probe; `connected_ip` và coverage phải cho biết địa chỉ đã thực sự kiểm tra.

## 6. Toàn vẹn và nhất quán

Raw nằm dưới `platform/runtime/`, không đưa vào Git; thư mục vật lý được cấu hình bằng `<RAW_STORE_DIR>`. Server tạo đường dẫn từ UUID, không dùng hostname để ghép đường dẫn tùy ý. Raw không được phục vụ như static content.

RawSink ghi `.part`, đóng file và tính SHA-256 trên byte lưu được. Sau đó rename sang artifact cuối và commit metadata. Nếu process bị hủy, artifact có thể vẫn được giữ với `complete=false`; giá trị hash chỉ xác nhận các byte đã giữ, không khẳng định tool đã chạy đủ.

Raw được finalize trước khi parse và ghi asset. Khi DB không commit được sau khi ghi file, artifact mồ côi được ghi nhận để đối chiếu; không xóa âm thầm. Khi DB còn metadata nhưng file bị mất, API ghi `artifact_missing` và export từ chối tạo báo cáo mới thay vì dựng lại raw giả.

Scan terminal không nhận thêm assets hoặc observation. Parser sửa lỗi phải tạo lần tái xử lý có version trong thiết kế sau; MVP dùng scan mới, giữ kết quả cũ.

Execution event được đóng bằng SCAN_FINALIZED và final_event_sequence cùng transaction finalize. Sau terminal chỉ cho append verification event, cập nhật cache kiểm chứng artifact và tạo report dẫn xuất theo DD-03/06; không sửa run, asset, metric hoặc report đã publish. Missing/mismatch không được sửa hash gốc cho khớp file mới.

## 7. Thời gian và phiên bản

Timestamp trong DB dùng `timestamptz`; API xuất ISO 8601 UTC có `Z`. PostgreSQL không giữ nguyên tên timezone gốc trong kiểu này, nên thời gian từ nguồn có offset hoặc chưa rõ timezone phải giữ thêm giá trị gốc và `source_timezone` nếu được nhập sau này. Xem [tài liệu PostgreSQL](https://www.postgresql.org/docs/current/datatype-datetime.html).

Elapsed run, execution và elapsed scan đo bằng đồng hồ monotonic trong cùng phiên Worker; queue_wait_ms là ngoại lệ tính từ timestamp DB vì đi qua các process. Queue wait âm trở thành null kèm lý do clock anomaly. Tool_runs.duration_ms, execution_duration_ms, scans.duration_ms và các giá trị dẫn xuất queue_wait_ms/end_to_end_ms theo biên đo ở [tài liệu 05, mục 8](05-so-sanh-va-bao-cao.md#8-biên-đo-thời-lượng). Không dựng lại duration monotonic bị mất sau crash bằng thời điểm recovery. Số 0 đo được khác null; run lỗi không được xếp là runtime hoàn thành.
