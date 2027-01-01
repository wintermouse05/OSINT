# DD-03 — Database và transaction

[Mục lục Detail Design](README.md)

## 1. Quy ước

Giữ sáu bảng của S06, bảng reports và bổ sung scan_events cho timeline vận hành; tổng tám bảng nghiệp vụ. UUID được tạo ở ứng dụng; thời gian DB dùng timestamptz; JSONB có schema kiểm tra ở tầng ghi. Trường không ghi nullable là NOT NULL. Các JSON snapshot chỉ chứa cấu hình không có secret. WP-02 đã hiện thực [migration/Repository](../../../../sources/infrastructure/README.md) và chạy trên PostgreSQL 16.16 trong môi trường kiểm thử; chưa áp dụng vào một deployment API/Worker.

Driver là `pg`; Repository dùng SQL có tham số. Mỗi transaction dùng cùng một client từ lúc BEGIN đến COMMIT/ROLLBACK, sau đó release. Không dùng `pool.query` rời rạc cho các câu lệnh trong transaction. Xem [node-postgres Transactions](https://node-postgres.com/features/transactions).

## 2. Data dictionary

### 2.1. projects

| Trường | Kiểu | Null/default | Ràng buộc |
| --- | --- | --- | --- |
| id | uuid | Bắt buộc | PK |
| name | varchar(200) | Bắt buộc | Trim không rỗng |
| case_type | varchar(32) | attack_surface | MVP chỉ nhận attack_surface |
| root_domain | varchar(253) | Bắt buộc | Canonical domain; không đổi sau scan đầu |
| scope_json | jsonb | Bắt buộc | Scope schema; action/CIDR qua guard |
| scope_version | integer | 1 | Lớn hơn 0 |
| roe_reference | varchar(200) | Bắt buộc | Tham chiếu hồ sơ, không upload secret |
| confirmed_by, confirmed_at | varchar(100), timestamptz | Bắt buộc | Người vận hành xác nhận |
| created_at, updated_at | timestamptz | Bắt buộc | UTC khi serialize |
| archived_at | timestamptz | Nullable | Archived không nhận scan mới |

Không đặt unique root_domain: cùng domain có thể có các case nghiên cứu khác nhau. Không dùng bản ghi project hiện tại thay snapshot scan trong báo cáo lịch sử.

### 2.2. scans

| Trường | Kiểu | Null/default | Ràng buộc |
| --- | --- | --- | --- |
| id, project_id | uuid | Bắt buộc | PK; FK projects |
| retry_of_scan_id | uuid | Nullable | FK scans; phải cùng project |
| idempotency_key | uuid | Bắt buộc | Unique trong scans |
| payload_hash, plan_hash | char(64) | Bắt buộc | SHA-256 hex |
| scope_snapshot, config_snapshot | jsonb | Bắt buộc | Bất biến từ lúc enqueue |
| pipeline_id, pipeline_version | varchar(64), varchar(32) | Bắt buộc | Giá trị đã khóa |
| plan_snapshot, step_state_json | jsonb | Bắt buộc | Plan bất biến, step state có kiểm soát |
| registry_revision | varchar(100) | Bắt buộc | Revision dùng khi compile |
| status, phase | varchar(16), varchar(32) | queued, waiting | Enum theo HLD |
| worker_session_id | uuid | Nullable | Chưa claim thì null |
| run_epoch | integer | 0 | Tăng khi claim; không âm |
| created_at | timestamptz | Bắt buộc | Dùng xếp hàng với id làm tie-breaker |
| started_at, finished_at, cancel_requested_at, heartbeat_at | timestamptz | Nullable | Phụ thuộc trạng thái |
| duration_ms, queue_wait_ms | bigint | Nullable | Không âm; chưa đo thì null |
| summary_json | jsonb | Object rỗng | Metric và cảnh báo cuối |
| result_version | integer | Nullable | Terminal sau finalize có giá trị 1 |
| final_event_sequence | bigint | Nullable | Sequence SCAN_FINALIZED; khóa tập execution event của kết quả cuối |

config_snapshot chứa request chuẩn hóa, limits, reference tới config fingerprint và metadata tên case/ROE ở thời điểm tạo; không chứa provider key. Terminal scan bắt buộc có finished_at, result_version và final_event_sequence trỏ SCAN_FINALIZED cùng scan; Repository kiểm tra trong transaction finalize. Queued scan chưa có started_at; cancelled trước chạy có thể không có duration.

### 2.3. tool_runs

| Trường | Kiểu | Null/default | Ràng buộc |
| --- | --- | --- | --- |
| id, scan_id | uuid | Bắt buộc | PK; FK scans |
| step_id, tool_id | varchar(64) | Bắt buộc | Unique scan/step; MVP unique scan/tool |
| role | varchar(16) | Bắt buộc | collection hoặc enrichment |
| plugin_version, plugin_api_version, parser_version | varchar(32) | Bắt buộc | Khóa theo plan |
| binary_version | varchar(100) | Nullable | Chưa preflight hoặc API source không có binary |
| input_contract, output_contract | varchar(64) | Bắt buộc | Contract ID |
| input_refs, provider_set, argv_redacted | jsonb | Mảng rỗng | Không có secret; core step không nằm bảng này |
| config_fingerprint | char(64) | Bắt buộc | Không hash secret thành fingerprint công khai |
| status | varchar(16) | queued | Enum tool run |
| run_epoch | integer | 0 | Epoch được Worker cấp |
| exit_code | integer | Nullable | API source hoặc chưa spawn có thể null |
| error_code, safe_message | varchar(64), varchar(500) | Nullable | Lỗi an toàn cho UI |
| warnings_json, counters_json | jsonb | Mảng/object rỗng | Raw/accepted/distinct/rejected, complete/truncated |
| started_at, finished_at | timestamptz | Nullable | Theo vòng đời |
| duration_ms | bigint | Nullable | Monotonic, không âm |
| execution_duration_ms | bigint | Nullable | ExecutionResult.duration_ms; không gộp với parse/projection |

### 2.4. assets và asset_sources

| Bảng/trường | Kiểu | Null/default | Ràng buộc |
| --- | --- | --- | --- |
| assets.id, scan_id | uuid | Bắt buộc | PK; FK scans |
| assets.hostname | varchar(253) | Bắt buộc | Unique scan/hostname |
| assets.ip_addresses | inet[] | Mảng rỗng | IP duy nhất từ DNS observation hợp lệ |
| assets.dns_observations, http_observations | jsonb | Mảng rỗng | Schema DD-01, có evidence refs |
| assets.first_observed_at, last_observed_at | timestamptz | Bắt buộc | First không sau last |
| asset_sources.id, scan_id, asset_id, tool_run_id | uuid | Bắt buộc | PK; composite FK cùng scan |
| asset_sources.evidence_refs | jsonb | Bắt buộc | Mảng không rỗng, refs đã được guard |
| asset_sources.observed_at | timestamptz | Bắt buộc | Thời điểm thu nguồn |

asset_sources unique theo asset/run; bảng này biểu diễn nguồn collection. DNS/HTTP run gắn evidence vào observation, không được đếm thêm là nguồn phát hiện hostname. Để lọc nguồn và tính metric, join cả trạng thái/complete của collector run.

### 2.5. raw_results

| Trường | Kiểu | Null/default | Ràng buộc |
| --- | --- | --- | --- |
| id, scan_id | uuid | Bắt buộc | PK; FK scans |
| tool_run_id | uuid | Nullable | Null với artifact Core; composite FK cùng scan nếu có |
| producer_step_id | varchar(64) | Bắt buộc | Step nằm trong plan hoặc step hệ thống đã đăng ký |
| artifact_class, kind | varchar(16), varchar(64) | Bắt buộc | raw/derived; kind theo Store registry |
| contract_id, schema_version | varchar(64), varchar(32) | Nullable | Derived record phải có contract |
| relative_path | text | Bắt buộc | Unique; server tạo, không có traversal |
| byte_size, record_count | bigint | 0 / nullable | Không âm; raw chưa parse có thể null count |
| sha256, scope_fingerprint | char(64) | Bắt buộc | Hash byte và Scope riêng |
| captured_at | timestamptz | Bắt buộc | File đã đóng |
| complete, truncated | boolean | Bắt buộc | Truncated kéo theo complete=false |
| verification_status | varchar(20) | not_checked | not_checked/verified/missing/hash_mismatch/io_error |
| verification_checked_at | timestamptz | Nullable | Thời điểm kiểm tra gần nhất, không phải captured_at |

Không lưu file `.part` như một artifact hoàn chỉnh. Raw phải có tool_run_id. Derived merge có thể không có run nhưng có step và lineage. Hash không được sửa sau khi publish; file thay đổi là mismatch, không cập nhật DB để làm khớp.

### 2.6. reports

| Trường | Kiểu | Null/default | Ràng buộc |
| --- | --- | --- | --- |
| id, scan_id | uuid | Bắt buộc | PK; FK scans |
| idempotency_key, payload_hash | uuid, char(64) | Bắt buộc | Key unique trong reports |
| result_version | integer | Bắt buộc | Khớp scan terminal |
| metric_schema_version | varchar(32) | Bắt buộc | MVP 1.0 |
| report_kind | varchar(16) | Bắt buộc | results hoặc diagnostic, xác định từ dữ liệu cuối |
| metadata_snapshot | jsonb | Bắt buộc | Allowlist trường export |
| snapshot_sha256 | char(64) | Bắt buộc | Hash model canonical |
| html_path, json_path | text | Bắt buộc | Relative path server cấp, unique |
| html_sha256, json_sha256 | char(64) | Bắt buộc | Hash từng file |
| html_size, json_size | bigint | Bắt buộc | Lớn hơn 0, không vượt giới hạn |
| created_at | timestamptz | Bắt buộc | Chỉ insert sau khi cả hai file có sẵn |

Không có row report building trong MVP: khóa per-scan bảo vệ build; chỉ row ready được công bố sau commit. Việc build dở được nhận diện bằng thư mục staging, không xuất hiện như báo cáo tải được.

### 2.7. scan_events

| Trường | Kiểu | Null/default | Ràng buộc |
| --- | --- | --- | --- |
| id, scan_id | uuid | Bắt buộc | PK; FK scans |
| sequence | bigserial | Server cấp | Unique toàn bảng; sắp thứ tự, API truyền chuỗi thập phân |
| event_key | varchar(160) | Bắt buộc | Unique scan_id/event_key, không nhận từ web |
| event_class | varchar(16) | execution | execution hoặc verification |
| tool_run_id, step_id | uuid, varchar(64) | Nullable | Run cùng scan; Core/event toàn scan có thể không có run |
| occurred_at | timestamptz | Bắt buộc | UTC do server cấp, không dùng thay sequence |
| code, level | varchar(64), varchar(8) | Bắt buộc | Code allowlist; info/warning/error |
| safe_message | varchar(500) | Bắt buộc | Không raw/secret/stack |
| data_json | jsonb | Object rỗng | Schema allowlist theo event code, không JSON tùy ý |

Event append-only, không sửa/xóa qua web. Mọi writer lấy row lock scan trước khi cấp sequence và insert; event chuyển trạng thái cùng transaction với thay đổi tương ứng. Scope PATCH không ghi per-scan event trong transaction khóa project; Worker ghi sự kiện thu hồi khi kiểm tra quyền. Thêm index scan_id/sequence và scan_id/level/sequence; composite FK run cùng scan, reference artifact trong data_json được service kiểm tra trước ghi.

Execution event kết thúc ở SCAN_FINALIZED. Finalization lưu final_event_sequence cùng summary/status/result_version; report chỉ lấy execution event đến cursor này. Verification event và cache kiểm tra artifact được phép ghi sau terminal, nhưng không làm tăng result_version hoặc thay đổi output thực nghiệm. Khóa scan để append event sau terminal chỉ phục vụ serialize audit, không cấp quyền ghi asset/run mới.

## 3. Khóa và index

```sql
CREATE UNIQUE INDEX scans_one_active
ON scans ((1)) WHERE status IN ('running', 'cancelling');

CREATE INDEX scans_queue
ON scans (created_at, id) WHERE status = 'queued';

CREATE INDEX scans_project_history
ON scans (project_id, created_at DESC, id DESC);

CREATE UNIQUE INDEX assets_scan_hostname
ON assets (scan_id, hostname);

CREATE UNIQUE INDEX asset_sources_asset_run
ON asset_sources (asset_id, tool_run_id);
```

FK dùng ON DELETE RESTRICT. Không có endpoint xóa nên không dùng cascade để làm mất evidence. Đặt unique `(id, scan_id)` ở assets/tool_runs và composite FK từ asset_sources/raw_results để chặn cross-scan reference ở DB. EvidenceRef bên trong JSONB được ResultSink kiểm tra trong transaction, vì JSON array không có FK tự động.

Các CHECK bắt buộc: enum status/role, counter không âm, truncated không complete, thời điểm hoàn tất phù hợp status và định dạng hash. `JSONB` đúng cú pháp chưa bảo đảm đúng schema. Tạo index cho IP/filter sau khi đo query plan trên fixture; không tuyên bố P95 đạt chỉ từ thiết kế index.

## 4. Transaction tạo scan và sửa project

### 4.1. Admission scan

Sử dụng mức READ COMMITTED với khóa tường minh, không giữ transaction trong lúc gọi provider hoặc chạy binary.

1. Validate cấu trúc và chuẩn hóa payload, tính request hash gồm operation và project ID; dữ liệu có nghĩa tập hợp được sắp ổn định. Chưa resolve Plugin/schema tham số theo registry hoặc ghép default từ profile hiện tại.
2. BEGIN trên một client; lấy transaction advisory lock `61002` cho admission vào hàng đợi.
3. Tìm idempotency key. Cùng hash trả row cũ với HTTP 200; khác hash trả conflict. Kết thúc transaction tại đây nếu key đã có. Replay không kiểm tra Worker heartbeat, registry/readiness, Scope hiện tại hoặc queue capacity; không tạo job mới. DB không truy cập được để tra key thì trả DB_UNAVAILABLE.
4. Khóa row project `FOR UPDATE`; kiểm tra archived, expected scope version và quyền.
5. Kiểm tra readiness cache/registry revision, compile plan từ cấu hình trong bộ nhớ và đếm queued không vượt 10. Không spawn tool trong transaction này.
6. Insert scan, tool_runs queued, step state ban đầu và snapshot; COMMIT rồi mới trả `202`.

Unique key vẫn là hàng rào cuối cho request đồng thời. Mọi đường tạo scan đều phải qua cùng admission lock; không dựa vào frontend disable nút. Scope PATCH lấy row project theo cùng quy tắc để không chen vào lúc chụp snapshot.

### 4.2. PATCH project

1. Validate DTO theo API Contract; expected_scope_version bắt buộc, Scope nếu được gửi phải đủ field. Bắt đầu transaction và khóa row project FOR UPDATE.
2. So version đầu vào với row đã khóa. Không khớp thì rollback, trả SCOPE_VERSION_CHANGED cùng expected/current version; không áp dụng patch.
3. Dựng trạng thái sau patch: field bỏ qua giữ nguyên; Scope được thay cả object. Canonicalize trước so sánh. Kiểm tra root/case type bất biến sau scan đầu và yêu cầu xác nhận khi thay Scope/root/ROE.
4. Đọc các scan queued/running/cancelling của project. Nếu còn scan active, chỉ nhận Scope giữ nguyên/thu hẹp theo API Contract và người xác nhận; từ chối metadata khác thay đổi hoặc archive. Không đợi process hoặc khóa row scan trong transaction này.
5. Nếu không có thay đổi hiệu lực, trả ProjectView hiện tại, không tăng version/timestamp. Nếu có, UPDATE các trường được phép và updated_at; khi Scope/root/ROE/người xác nhận đổi, tăng scope_version đúng một lần và cập nhật confirmed_at. Name/archive riêng không tăng scope_version. COMMIT rồi trả 200 cùng ProjectView mới.

Hai PATCH đổi Scope cùng expected version được serialize trên row project: chỉ một request ghi được, request còn lại thấy version mới và trả conflict. Khi PATCH chỉ sửa metadata, trường Scope bị bỏ qua không được ghi lại từ bản sao cũ. Admission scan cũng khóa cùng row project nên không chụp snapshot xen giữa kiểm tra version và UPDATE; Worker tiếp tục kiểm tra quyền hiện tại theo DD-02. Các scan/report lịch sử giữ nguyên snapshot.

## 5. Claim, cancel và ghi kết quả

Claim chỉ diễn ra khi Worker giữ lock phiên hợp lệ. `claimNext(session)` chỉ nhận session ID của Worker; scan ID và epoch được cấp trong transaction, không lấy từ caller:

```sql
SELECT id
FROM scans
WHERE status = 'queued'
ORDER BY created_at, id
FOR UPDATE SKIP LOCKED
LIMIT 1;
```

Trong cùng transaction, UPDATE status, worker_session_id, run_epoch = run_epoch + 1 và timestamp; đọc lại row mới để tạo ClaimedScan cùng WorkerOwner. Chỉ trả kết quả sau COMMIT thành công; không có row thì trả null. Hủy queued lấy cùng row lock nên không thể vừa cancelled vừa được claim thành công. Hủy running chỉ ghi intent, không chờ process trong DB transaction.

Mỗi batch projection khóa row scan trước, kiểm tra session/epoch và nonterminal. Sau đó upsert assets và merge evidence refs theo danh tính `(raw_result_id, tool_run_id, record_index, json_pointer)`. Chỉ commit run succeeded sau khi parse/derived output/projection hoàn thành. Một replay batch không tạo source trùng.

Tất cả đường ghi theo thứ tự khóa scan trước rồi run/asset theo ID ổn định. Scope PATCH khóa project nhưng không đợi process; chỉ thu hẹp quyền khi có queued/running/cancelling scan. Worker không lấy khóa project sau khi đã giữ khóa scan; chỉ đọc quyền mới tại ranh giới dispatch.

## 6. Terminal và bất biến

Finalize khóa scan, đọc cancel intent, kiểm tra owner, chốt step state/summary/status/result_version, append SCAN_FINALIZED và lưu final_event_sequence trong một transaction. Hủy queued cũng chốt cursor này. Sau terminal, Repository từ chối ghi run, asset, artifact mới hoặc execution event mới. Report là tài nguyên dẫn xuất riêng, được phép insert sau đó.

Metadata gốc của raw_results, gồm owner/path/hash/size/contract và complete/truncated, bất biến sau publish. Ngoại lệ được phép sau terminal chỉ là verification_status/verification_checked_at do EvidenceVerificationService cập nhật và verification event đi kèm. Mở/kiểm hash file ngoài transaction; khi ghi cache lấy khóa scan rồi artifact, kiểm tra expected hash gốc còn khớp và không ghi đè kết quả có checked_at mới hơn. Missing/mismatch không được cập nhật expected hash. Cache không tham gia source metrics hay thay đổi report đã publish.

Lỗi transaction rollback không làm raw file biến mất. DD-06 quy định cách đối chiếu orphan file. Không mở transaction DB bao quanh CLI hoặc toàn bộ thao tác ghi file để cố giả lập một transaction phân tán.

## 7. Migration

Migration SQL được đánh số tăng, chạy bởi một process migration riêng trước API/Worker; không chạy đồng thời ở hai process startup. Migration dùng advisory lock `61003` và bảng kỹ thuật `schema_migrations` ghi version/checksum/applied_at; bảng kỹ thuật này không thay tám bảng nghiệp vụ.

Không tự sửa schema production bằng ORM synchronize hoặc chạy migration phá dữ liệu khi container khởi động. MVP chưa có dữ liệu production nhưng thiết kế vẫn giữ yêu cầu backup trước migration có thay đổi dữ liệu.

## 8. Kết quả WP-02

Migration 001-initial.sql và schema_migrations có transaction lock/checksum; các Repository/query được tổ chức trong Infrastructure, không đưa pg vào Core/Plugin. Khóa Worker 61001 được giữ trên connection riêng; mọi transaction ghi Worker cũng chạy nối tiếp trên connection này. Đây là chi tiết hóa để connection mất thì transaction chưa commit rollback, thay vì chuyển quyền ghi sang một pool client khác. Epoch/session trong row vẫn được kiểm tra.

Project PATCH dùng ProjectScopePolicy của Core được cấp qua port; Infrastructure không import Core. Query asset/queue/evidence lấy count/items cùng snapshot đọc. Source refs gộp theo danh tính quy định; DNS/HTTP observation không thêm collection source. Register/verification/report Repository chỉ kiểm metadata và transaction; byte/hash file vẫn chờ Store/Runner/Report Builder.

[Bằng chứng WP02](../../../../data/platform/verification/WP02/README.md) ghi 28 integration test DB thật và 125 unit/contract test đạt, gồm rollback giữa transaction khi terminate connection, restart giữ dữ liệu và các race/FK/cursor. Kết quả không tự đóng kiểm chứng API restart, thu hồi request mạng, artifact filesystem hoặc xuất file report thật.
