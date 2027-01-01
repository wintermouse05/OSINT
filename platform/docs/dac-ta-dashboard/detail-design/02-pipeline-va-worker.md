# DD-02 — Pipeline và Worker

[Mục lục Detail Design](README.md) · [Contracts](01-contracts-va-plugin.md) · [Transaction](03-database-va-transaction.md)

## 1. Thành phần và phương thức

| Thành phần | Phương thức | Trách nhiệm |
| --- | --- | --- |
| `PipelineCompiler` | `compile(request, template, registry, scope)` | Validate, lọc step và khóa plan |
| `PipelineScheduler` | `nextReadyStep(plan, states)` | Chọn step theo thứ tự topo cố định |
| `ScopeGuard` | `validateInput`, `authorizeAction`, `validateConnection` | Kiểm tra dữ liệu và quyền tại từng biên |
| `ScanExecutor` | `run(claimedScan, ports, signal)` | Thực thi vòng đời và quyết định terminal status |
| `ProcessRunner` | `run(request, signal)` | Cấp process group, stream, deadline và cancel |
| `InputReader` | `read(ref, signal)` | Đọc record đầu vào đã xác minh, giới hạn theo step |
| `HttpTransport` | `request(request, signal)` | Gọi operation đã đăng ký, quản lý Scope, raw, deadline và byte cap |
| `ProjectionService` | `acceptBatch(records, owner)` | Canonicalize, lưu asset và evidence refs |
| `RecoveryService` | `reconcile(workerSession)` | Kết thúc công việc gián đoạn, không tự scan lại |

Scheduler là thuật toán Core; Worker là process cung cấp Repository, Store, InputReader, Runner, HttpTransport và clock cho thuật toán. Các method không phụ thuộc NestJS. Các contract đọc input/gọi HTTP ở DD-01; Plugin không tự mở file hoặc tạo HTTP client ngoài các port này.

## 2. Biên dịch plan

1. Validate request và template schema; chặn step ID trùng, ID `seed` do người dùng định nghĩa, reference thiếu và self-reference.
2. Chọn collection IDs theo request. Loại các collector không chọn; loại DNS/HTTP khi không bật. HTTP bật nhưng DNS tắt là request không hợp lệ.
3. Cập nhật input của merge theo các collector còn lại. Phải còn ít nhất một collector và chỉ một instance mỗi tool ID trong MVP.
4. Resolve factory theo registry snapshot. Ghép default tham số từ template/profile với `tool_parameters` đã được request cấp; validate object cuối theo schema đã đăng ký, không dựa vào validator tự thêm default ngầm. Kiểm tra Plugin API major, input/output contract và required actions. Trong MVP, collection nhận domain seed và trả hostname set; enrichment chỉ dùng các cặp contract DNS/HTTP đã đăng ký.
5. Tạo graph; input `seed` có kiểu `domain_seed/v1`. Core merge chỉ nhận nhiều `hostname_set/v1`; các Plugin khác một input đúng kiểu.
6. Chạy Kahn topological sort. Các node cùng sẵn sàng sắp theo step ID bằng thứ tự ký tự ổn định, không dùng locale máy. Nếu số node đã lấy nhỏ hơn tổng node thì graph có chu trình.
7. Gắn Plugin version, parser/schema version, timeout, action, runtime/config fingerprint và dependency policy vào từng step.
8. Tạo plan snapshot, tính plan hash theo JSON Canonicalization Scheme; lưu cùng Scope snapshot và registry revision.

Không hash các secret. `request_hash` nhận diện request chuẩn hóa và route/parent ID; `plan_hash` nhận diện plan đã resolve. Hai hash có mục đích khác nhau. Replay idempotency trả scan cũ trước khi resolve registry hiện tại, theo DD-03.

JSON Canonicalization Scheme được định nghĩa trong [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785). Các danh sách có nghĩa tập hợp như tool IDs được sắp trước canonicalization; các mảng có thứ tự nghiệp vụ như topo order được giữ thứ tự. Không tự gọi `JSON.stringify` trên object có thứ tự key ngẫu nhiên rồi coi đó là canonical hash.

## 3. Quyền chạy và nhận job

Worker chạy một instance trên Linux. Khi khởi động, Worker lấy session advisory lock `61001` trên một connection PostgreSQL chuyên dụng; lock không được gắn vào connection đã trả về pool. Nếu không lấy được lock, Worker không dispatch job.

Worker tạo WorkerSession chứa `session_id` sau khi giữ lock phiên; poll hàng đợi mỗi một giây khi rảnh bằng `claimNext(session)`. Trong transaction ngắn, Repository chọn scan queued cũ nhất bằng `FOR UPDATE SKIP LOCKED`, đổi sang running, tăng `run_epoch`, ghi session ID/timestamp rồi commit. Kết quả là ClaimedScan gồm snapshot scan và WorkerOwner do Repository cấp sau commit; không có job thì trả null. Không giữ row lock trong lúc công cụ chạy mạng. Unique index chỉ cho một scan running/cancelling là lớp bảo vệ DB bổ sung.

`WorkerOwner` gồm scan ID, session ID và run epoch. Mọi ghi step/projection/finalize kiểm tra owner còn hợp lệ và scan chưa terminal. Transaction không match owner thì rollback và dừng run; không ghi bằng chứng của process cũ vào scan đã phục hồi.

Advisory lock và row lock được mô tả tại [PostgreSQL Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html). Chúng không làm CLI hoặc HTTP request bên ngoài đạt exactly-once.

## 4. Trình tự chạy step

```mermaid
sequenceDiagram
    participant W as ScanExecutor
    participant DB as Repository
    participant P as Plugin
    participant R as ProcessRunner
    participant S as EvidenceStore
    W->>DB: Kiểm tra owner, cancel và quyền hiện tại
    W->>P: Preflight đúng version đã khóa
    W->>DB: Ghi run running
    W->>P: Execute với input refs và signal
    P->>R: Chạy runtime đã đăng ký
    R->>S: Stream raw có backpressure
    R-->>P: Exit/timeout/cancel sau khi thu hồi process
    P-->>W: ExecutionResult và artifact refs
    W->>S: Kiểm tra raw đã finalize/hash
    W->>P: Normalize từ raw đã đóng
    P-->>W: Record theo contract
    W->>DB: Commit từng batch record và Provenance
    W->>DB: Commit run summary và step terminal
```

Kiểm tra đầu vào và Scope diễn ra cả khi compile và ngay trước dispatch. Worker poll thay đổi quyền cùng chu kỳ tối đa hai giây trong run; khi bị thu hồi quyền, abort process group theo giới hạn dừng mềm năm giây và giữ kết quả đã thu với mã `SCOPE_REVOKED`. Không dispatch bước mới dựa trên quyền cũ. Request đã gửi hoặc đang bay trên mạng không thể thu hồi; một CLI chạy cả danh sách đích có khoảng trễ dừng hữu hạn, không được mô tả là dừng tức thì ở từng request.

Preflight phiên bản thiếu tạo lỗi `PLUGIN_VERSION_UNAVAILABLE`. Không tự đổi sang binary/Plugin mới. Nhánh collection độc lập vẫn được scheduler xem xét nếu lỗi không phải lỗi toàn scan.

## 5. Normalization, merge và nhánh thiếu dữ liệu

Canonical hostname theo thứ tự: trim, lowercase ASCII, bỏ một dấu chấm cuối, kiểm tra độ dài domain/label và cú pháp, từ chối wildcard rồi kiểm tra Scope. Parser CT tách các tên trong field nhiều dòng trước bước này. Không đổi một wildcard thành hostname root để probe.

DNS record qua schema theo record type trước khi vào batch projection: A nhận IPv4, AAAA nhận IPv6 và CNAME nhận hostname đã canonicalize. Core kiểm tra độ dài label và canonicalize IP trước gộp trùng; chỉ A/AAAA hợp lệ đi vào cột `inet[]`. Sai định dạng hoặc address family tạo rejected reason trong ParseSummary, không làm cả batch lỗi do DB cast.

Projection ghi batch tối đa 500 record trong một transaction. Record hợp lệ trước khi parser lỗi có thể đã được lưu; nguồn của chúng bị đánh dấu partial khi run thất bại. Những asset này vẫn xem được để điều tra, nhưng không làm thành một tập collection thành công.

Core merge chờ mọi collector cha terminal. Lấy output từ cha `succeeded`, kể cả output incomplete có cảnh báo coverage. Bỏ output của cha failed/cancelled/skipped khỏi input downstream và giữ reason. Merge hash hostname để gộp trùng, hợp evidence refs và sắp hostname trước tạo derived artifact.

- Có collector succeeded với tập rỗng: merge hợp lệ, có thể xuất tập rỗng complete.
- Có nguồn thiếu hoặc incomplete: output merge `complete=false`; downstream chỉ nhận nếu manifest cho phép incomplete.
- Không có collector succeeded: merge skipped `NO_SUCCESSFUL_COLLECTOR`; DNS/HTTP phía sau skipped `UPSTREAM_UNAVAILABLE`.
- Merge rỗng hợp lệ: DNS/HTTP skipped `NO_ELIGIBLE_TARGETS`, không tính là lỗi thực nghiệm.

`observed_assets_total` đếm mọi asset hợp lệ đã commit, kể cả partial. `comparable_union` chỉ dùng collector succeeded và đủ dữ liệu; khi thiếu nguồn, nhãn union quan sát được thể hiện tập nguồn đã dùng. Hai số không được dùng thay nhau trong UI/report.

## 6. ProcessRunner

ProcessRunner resolve runtime key sang executable/argv builder tin cậy. Linux child chạy process group riêng bằng `spawn` bất đồng bộ, `shell=false`, stdin không tương tác, stdout/stderr là stream và environment theo allowlist. Không kế thừa proxy/credential không khai báo từ host.

Runner ghi các stream qua sink có backpressure; kết thúc process không có nghĩa stream đã đóng. Chờ sự kiện close và đóng sink trước hash/finalize. Startup error, exit code khác 0, timeout, signal và lỗi ghi file là các outcome khác nhau. Tham khảo [Node.js Child Process](https://nodejs.org/api/child_process.html).

Cancel/deadline gửi SIGTERM tới process group, chờ tối đa năm giây rồi SIGKILL nhóm còn lại; xác nhận process và stream đã kết thúc trước finalize. `child.killed=true` chỉ là đã gửi signal, không phải bằng chứng mọi process con đã dừng. Tool được tích hợp phải không tự tách thành daemon ngoài supervision; Plugin không đáp ứng điều này chưa đạt contract test.

## 7. Hủy và thứ tự finalize

API hủy queued scan trong transaction, đặt cancelled, finished timestamp, result_version=1 và summary cuối; các tool run chưa bắt đầu đổi cancelled với mã `CANCELLED_BEFORE_START`. Worker claim không còn thấy scan này. Với running, API ghi cancelling/cancel_requested_at. Worker poll tối đa hai giây, abort context và dừng process group.

Finalization khóa row scan, đọc lại cancel_requested_at rồi quyết định một lần:

| Ưu tiên | Điều kiện | Kết quả |
| --- | --- | --- |
| 1 | Đã có yêu cầu hủy trước transaction finalize | cancelled |
| 2 | Lỗi storage/DB không thể tiếp tục hoặc hết deadline toàn scan | failed |
| 3 | Không có collector succeeded | failed |
| 4 | Có step failed, dependency skipped không trung tính hoặc output cần thiết incomplete | partial |
| 5 | Các bước được chọn thành công hoặc skipped NO_ELIGIBLE_TARGETS | completed |

Ghi status, summary, result_version=1 và finished_at trong cùng transaction. Terminal row không được ghi asset mới. Gọi hủy sau commit terminal chỉ trả trạng thái đã có. Nếu DB đang mất kết nối, dừng process trước; recovery chốt trạng thái khi DB hoạt động lại, không ghi giả rằng đã commit.

Finalization giữ trạng thái thực của từng step trong step_state_json. Không đổi failed/cancelled/skipped thành succeeded để đồng bộ màu với scan. Merge không có collector thành công giữ skipped NO_SUCCESSFUL_COLLECTOR; merge chưa chạy khi hủy giữ cancelled; merge đã succeeded trước khi hủy bước sau vẫn giữ succeeded. ScanView.steps lấy từ state này, không được dựng từ scan.status.

Trước commit terminal, không để tool run còn queued/running: bước chưa chạy sau cancel thành cancelled; bước không thể chạy sau fatal/upstream failure thành skipped với reason. Run đã succeeded không bị đổi thành cancelled chỉ vì người dùng hủy một bước sau đó.

## 8. Recovery và mất kết nối

Heartbeat cập nhật mỗi năm giây. API chỉ nhận scan mới khi heartbeat không quá 15 giây và registry khớp. Heartbeat chậm không đủ để một Worker khác giành quyền chạy.

Connection giữ advisory lock bị mất khiến Worker ngừng dispatch, abort process group và thoát; không reconnect rồi âm thầm tiếp tục scan cũ. Khi restart có kiểm soát, supervisor phải xác nhận process/container Worker cũ đã dừng. Nếu không xác nhận được, readiness không đạt, cần xử lý process cũ trước khi dispatch tiếp.

Recovery khóa các scan nonterminal của phiên cũ. Run đang chạy đổi failed `WORKER_INTERRUPTED`; run chưa bắt đầu đổi skipped `WORKER_INTERRUPTED`. Giữ collector đã succeeded và artifact/projection đã commit. Có cancel thì scan cancelled; không cancel thì có collector succeeded cho partial, không có cho failed. Đánh dấu derived output đang viết là incomplete hoặc orphan; không tự đọc file `.part` như raw hoàn chỉnh.

MVP bảo đảm không có hai chủ thể hợp lệ ghi cùng scan ở DB và không tự retry mạng. Không bảo đảm một request bên ngoài chưa kịp ghi log chưa từng xảy ra; giới hạn đó phải được ghi trong nhật ký sự cố.

## 9. Event và phép đo vận hành

Core phát domain event có code và dữ liệu allowlist qua Repository; không import SQL, logger driver hoặc UI. Application service/Worker append scan_events cùng transaction thay đổi scan/run/step. Các event tối thiểu: SCAN_QUEUED, SCAN_STARTED, PREFLIGHT_FAILED, STEP_STARTED, STEP_FINISHED, PARSE_SUMMARY, CANCEL_REQUESTED, SCOPE_REVOKED, WORKER_INTERRUPTED và SCAN_FINALIZED. Outcome/reason được giữ trong dữ liệu event, không suy mọi STEP_FINISHED là thành công.

PARSE_SUMMARY chứa accepted/distinct/rejected và nhóm reason count, không phát event cho từng record. Không ghi event từ mỗi poll heartbeat/query. Unexpected exception dùng safe code/message, không serialize raw, argv/env, provider key hoặc stack. event_key ổn định theo scan/step/epoch/transition để replay transaction không tạo bản sao.

Scope PATCH không khóa scan để ghi event. Worker phát SCOPE_REVOKED khi phát hiện quyền mới trước dispatch hoặc trong poll, kèm Scope version cũ/mới. Admission/cancel/finalize ghi event trong các transaction đã giữ quyền tương ứng. Queue snapshot và heartbeat chỉ là dữ liệu quan sát; quyền claim vẫn là advisory lock/session/epoch.

Runner trả ExecutionResult.duration_ms theo monotonic clock; Repository lưu thành tool_runs.execution_duration_ms. Elapsed run còn gồm parse/projection và được lưu riêng tại tool_runs.duration_ms. Elapsed scan đo trong cùng phiên Worker; recovery không suy lại thời lượng monotonic từ timestamp của phiên đã mất. Quy tắc mốc đo và giá trị null ở tài liệu 05.
