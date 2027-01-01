# DD-01 — Contracts và Plugin

[Mục lục Detail Design](README.md)

## 1. Kiểu và validation

Contract là cấu trúc dữ liệu có tên và version; port là interface mà Core gọi để yêu cầu lưu trữ hoặc thực thi. Payload từ CLI/API phải qua runtime validation trước khi trở thành domain record. TypeScript chỉ kiểm tra chương trình lúc build, không chứng minh JSON từ tool hợp lệ.

JSON Schema tại [schemas/](schemas/README.md) dùng Draft 2020-12, `additionalProperties=false` tại các object nghiệp vụ cố định. URI `urn:osint:*` là định danh schema trong registry cục bộ; validator không tải schema qua mạng. Mọi `$ref` được bind từ package Contracts đã khóa version.

| Kiểu | Quy tắc |
| --- | --- |
| `UUID` | UUID hợp lệ; API không diễn giải UUID thành đường dẫn file |
| `UtcInstant` | RFC 3339 có hậu tố `Z`; timestamp nguồn chưa rõ timezone không ép vào kiểu này |
| `Sha256` | 64 ký tự hex chữ thường; hash artifact tính trên byte, không trên JSON đã parse lại |
| `ContractId` | Một trong bốn contract v1 của MVP; major khác phải được đăng ký rõ |
| `EvidenceRef` | Raw artifact ID, JSON pointer hoặc record index, collector run ID và hostname liên quan |
| `ArtifactRef` | Scan, producer step/run, Scope fingerprint, class, schema, hash và trạng thái đầy đủ |

`record_index` bắt đầu từ 0 trong tập data record của parser, không tính header CSV. Nếu có `line_number` thì bắt đầu từ 1 trên file gốc. `json_pointer` theo RFC 6901. Không dùng một chỉ số mơ hồ chung cho cả ba loại vị trí.

### 1.1. HTTP view contract

WP-01 đã hiện thực [public HTTP export](../../../../sources/contracts/http-schemas/README.md) tại @osint/contracts/http, dùng được trên Node/browser và không import Node fs. Type/schema view v1.1 tách khỏi record Core v1.0; root export hiện có vẫn giữ validator record phía Node. Frontend chỉ được import public HTTP export, boundary test chặn root/deep import và module HTTP kéo runtime đọc file.

Schema JSON được xuất từ module nguồn, fixture hợp lệ và các ca invalid/semantic kiểm counter 0/null, bigint cursor, step/run/progress, health/queue/event/evidence và report model. HTTP Gateway reject payload không đúng v1.1; localStorage/report demo cũ tiếp tục theo type legacy, không tự tạo metadata thực thi/evidence. Bằng chứng ở [WP01](../../../../data/platform/verification/WP01/README.md), chưa thay kiểm chứng API/DB/Worker.

## 2. Interface BasePlugin

Các type phụ được định nghĩa bằng schema và bảng bên dưới. Đoạn mã mô tả interface thiết kế; package Contracts đã có các type/port tương ứng. Repository PostgreSQL đã có ở WP-02; transport mạng/File Store còn chờ WP-03, chưa được ghép vào Worker process ở WP-04.

```typescript
interface BasePlugin {
  readonly descriptor: PluginManifest;
  preflight(runtime: RuntimeDescriptor): Promise<Readiness>;
  execute(context: ExecutionContext): Promise<ExecutionResult>;
  normalize(context: ParseContext): AsyncIterable<NormalizedRecord>;
}

interface ExecutionContext {
  readonly scan: ScanContext;
  readonly inputs: readonly ArtifactRef[];
  readonly inputReader: InputReader;
  readonly parameters: Readonly<Record<string, unknown>>;
  readonly runner: ToolRunner;
  readonly http: HttpTransport;
  readonly rawSink: RawSinkFactory;
  readonly signal: AbortSignal;
}

interface ParseContext {
  readonly artifacts: readonly ArtifactRef[];
  readonly inputContract: ContractId;
  readonly reader: EvidenceReader;
  readonly signal: AbortSignal;
}
```

Core cấp `ExecutionContext`; Plugin không tự tạo scan context hoặc Repository. Worker lắp InputReader, ToolRunner và HttpTransport qua các interface Contracts; Plugin không import File Store, PostgreSQL hoặc HTTP client cụ thể. RuntimeDescriptor chỉ chứa runtime key và cấu hình không chứa secret. Secret binding diễn ra trong Runner/HttpTransport từ cấu hình Worker; descriptor/readiness không xuất giá trị key.

`normalize` là parser theo format của tool. Core chạy bước canonicalize/Scope sau parser. Với nguồn hostname, parser trả candidate với Provenance; Core mới tạo tập `hostname_set/v1` đã qua guard cho step kế tiếp.

## 3. Giá trị trả về

| Đối tượng | Trường | Quy tắc |
| --- | --- | --- |
| `Readiness` | `ready`, `reason_code`, `binary_version`, `capabilities`, `checked_at` | Check cục bộ; thiếu provider không bị che bằng ready tổng quát |
| `ExecutionResult` | `outcome`, `exit_code`, `duration_ms`, `artifacts`, `error`, `warnings`, `complete`, `truncated` | `outcome=succeeded/failed/cancelled`; chưa nói parser thành công |
| `ParseSummary` | Record hợp lệ, rejected, vị trí lỗi, output ref | Core tạo summary sau khi đọc iterator; parser lỗi làm run thất bại dù exit code 0 |
| `RunSummary` | ExecutionResult, ParseSummary, versions, counters | Run chỉ `succeeded` sau khi raw, parse và projection đã commit |

Không throw chuỗi tùy ý làm lỗi nghiệp vụ. Lỗi có `code`, `category`, `safe_message`, `retryable=false` mặc định và chi tiết không chứa secret. Exception bất ngờ được Worker bọc thành `PLUGIN_INTERNAL_ERROR`, giữ raw đã đóng, không serialize stack ra UI.

## 4. Các port

```typescript
interface InputReader {
  read(ref: ArtifactRef, signal: AbortSignal): AsyncIterable<ContractRecord>;
}

interface ToolRunner {
  run(request: ToolExecutionRequest, signal: AbortSignal): Promise<ExecutionResult>;
}

interface HttpTransport {
  request(request: HttpExecutionRequest, signal: AbortSignal): Promise<ExecutionResult>;
}

interface EvidenceStore {
  createSink(owner: ArtifactOwner): Promise<RawSink>;
  openVerified(ref: ArtifactRef): Promise<EvidenceReader>;
}

interface PipelineCompiler {
  compile(request: CompileRequest, registry: RegistrySnapshot): CompiledPlan;
}

interface WorkerSession {
  readonly session_id: UUID;
}

interface WorkerOwner {
  readonly scan_id: UUID;
  readonly session_id: UUID;
  readonly run_epoch: number;
}

interface ClaimedScan {
  readonly scan: ScanSnapshot;
  readonly owner: WorkerOwner;
}

interface ScanRepository {
  claimNext(session: WorkerSession): Promise<ClaimedScan | null>;
  commitStep(result: StepCommit, owner: WorkerOwner): Promise<void>;
  requestCancel(scanId: UUID): Promise<ScanView>;
}
```

`ContractRecord` là union các record của bốn contract MVP: DomainSeedRecord, HostnameRecord, DnsRecord và HttpRecord. InputReader đọc seed đã khóa trong scan snapshot hoặc derived artifact đã đăng ký. Reader chỉ cho đọc các ref trong `ExecutionContext.inputs` của step hiện tại, kiểm tra scan ID, Scope fingerprint, contract/version và hash trước khi cấp record. Artifact được đọc qua Store; Plugin không nhận physical path. Việc đọc dạng iterator có backpressure và nhận AbortSignal, không tải cả output vào bộ nhớ. EvidenceReader trong ParseContext phục vụ đọc raw để parse sau execution, không thay InputReader của bước execute.

| Request | Trường | Quy tắc |
| --- | --- | --- |
| `ToolExecutionRequest` | `runtime_key`, target, input refs, options | Target đã validate; options đúng schema; không có shell command |
| `HttpExecutionRequest` | `runtime_key`, `operation_id`, target, options | Operation đã đăng ký; không nhận URL, header, secret hoặc đường dẫn tùy ý |

ToolRunner ánh xạ runtime key sang executable và argv builder đã đăng ký. Khi CLI cần file/stdin đầu vào, Runner materialize ref bằng cùng InputReader được giới hạn theo step và quản lý vòng đời file tạm; Plugin không tự tìm file trong Raw Store. DNS enrichment đọc hostname qua InputReader; Plugin cần tự tạo request theo record cũng đọc qua port này.

HttpTransport resolve operation sang method, endpoint và cách encode tham số tin cậy từ Worker config. Với nguồn provider như crt.sh, endpoint nằm trong allowlist provider; target domain là tham số truy vấn đã validate, không được dùng làm URL đích. Với HTTP probe tới asset, transport áp dụng Scope Guard tại DNS/địa chỉ kết nối; capability chỉ bật sau kiểm chứng mạng quy định trong DD-07. Không tự theo redirect hoặc retry mạng.

Runner và HttpTransport cùng chịu deadline của run/scan, AbortSignal, byte cap và ghi raw có backpressure theo DD-06. HTTP status thuộc metadata execution; body vẫn được đóng/hash thành raw artifact trước khi parser đọc. HttpTransport trả ExecutionResult với `exit_code=null`, các artifact đã finalize và error/warning đã làm sạch; không trả body/stream không giới hạn cho Plugin. Mọi request trong một run dùng chung ngân sách thời gian và byte, không đặt lại giới hạn theo từng request. Plugin API/HTTP không bypass bằng HTTP client không quản lý.

WorkerSession chỉ định danh process đã giữ lock phiên theo DD-02. `claimNext` tự chọn scan và tăng epoch trong transaction DD-03, trả owner sau commit; hàng đợi rỗng trả null. Caller không truyền scan ID hoặc epoch vào thao tác claim. ScanSnapshot chứa scan/project ID và plan/Scope/config snapshot đã khóa; Worker tạo ScanContext cho từng step từ snapshot này. Các thao tác ghi sau claim phải dùng đúng owner được trả về.

## 5. Registry và vòng đời

Registry load từ các package đã import tại composition root. Khóa tra cứu là `plugin_id + plugin_version`; không dùng display name. Khi startup, kiểm tra manifest, schema, factory, runtime key và contract compatibility; mục lỗi không được enabled.

RegistrySnapshot có `revision`, các descriptor, config fingerprint và readiness snapshot. API đọc bản mô tả an toàn từ cùng bộ cấu hình build mà Worker dùng; Worker vẫn preflight lại trước chạy. Nếu hai process khác registry revision, API không giả định tool sẵn sàng; readiness báo `REGISTRY_MISMATCH`.

| Thao tác | Input | Output | Tác dụng phụ |
| --- | --- | --- | --- |
| `listDescriptors` | Bộ lọc role | Manifest an toàn | Không gọi tool/Internet |
| `resolve` | ID và version khóa | Factory đúng version | Không fallback version |
| `checkReadiness` | RuntimeDescriptor | Readiness có timestamp | Đọc executable/config cục bộ |
| `disable` | Cấu hình backend | Registry revision mới khi nạp lại | Không xóa dữ liệu lịch sử |

Readiness có TTL 30 giây ở API. Giá trị cũ hơn hoặc Worker mất heartbeat không được dùng để nhận scan thật. Một response `ready=true` không bảo đảm provider không lỗi ở runtime.

### 5.1. Schema tham số và khả năng render

Manifest giữ parameter_schema_id; RegistrySnapshot khóa schema/version, default an toàn và factory. ToolView chỉ xuất parameter_schema và parameter_defaults được phép công khai, kèm parameter_form.status supported/unsupported và reason_code. Secret binding vẫn nằm trong Runner/HttpTransport. Không thêm secret, executable, config path hoặc shell flags thành field web.

| Loại field | Ràng buộc MVP | Widget |
| --- | --- | --- |
| boolean | Giá trị true/false, default tường minh | Checkbox |
| enum | Tập scalar hữu hạn đã đăng ký | Select |
| integer/number | minimum và maximum hữu hạn | Number input |
| string | maxLength bắt buộc; pattern nếu schema có | Text input |

Object gốc phải có additionalProperties=false. Nested object, array, composition phức tạp hoặc format/widget chưa hỗ trợ khiến parameter_form unsupported. Field writeOnly, password hoặc được phân loại secret không được đưa lên UI. Không đánh dấu supported chỉ vì JSON Schema có cú pháp hợp lệ. Backend kiểm tra input chỉ chứa các public key được cấp, ghép default của profile đã khóa rồi validate object cuối bằng schema đăng ký; default không do validator tự chèn.

Frontend sinh form theo schema, không rẽ nhánh theo tên tool. Tool chỉ chọn được khi readiness, projection và parameter_form đều phù hợp. Schema/profile đổi sau submit không đổi payload của lần retry có cùng idempotency key; replay đã commit được xử lý trước khi resolve registry hiện tại. Các field version/schema của plan cũ vẫn được đọc từ snapshot.

## 6. Contract dữ liệu

Payload chuyển giữa step dùng ArtifactRef; schema record nằm trong `records.schema.json`.

| Contract | Record | Trường có ý nghĩa |
| --- | --- | --- |
| `domain_seed/v1` | Context trong scan snapshot | Root domain, Scope fingerprint |
| `hostname_set/v1` | HostnameRecord | Hostname, thời điểm, evidence refs, quality |
| `dns_observation/v1` | DnsRecord | Query/type, outcome, values, resolver, raw ref |
| `http_observation/v1` | HttpRecord | URL, connected IP, outcome, code, title, technologies, raw ref |

DNS A chỉ nhận IPv4, AAAA chỉ nhận IPv6, CNAME nhận hostname ASCII đã canonicalize; schema ràng buộc từng phần tử `values` theo `record_type`. Core kiểm tra thêm độ dài từng label, canonicalize IP trước gộp trùng và chỉ đưa giá trị A/AAAA hợp lệ vào `assets.ip_addresses`. Record sai bị rejected trước projection, không đợi PostgreSQL cast sang `inet` để phát hiện lỗi. CNAME ngoài Scope được giữ như observation, không tự cấp quyền probe tên đích.

IP trong schema chỉ kiểm tra định dạng; quyền truy cập IP được Scope Guard kiểm tra riêng. Hostname format cũng không chứng minh thuộc Scope. `complete=true` không được đi cùng `truncated=true`.

Mỗi output normalized/merge giữ input lineage và Scope fingerprint. Core validate schema từng record và ref cùng scan trước projection. Rejected record có reason trong summary và raw còn nguyên; không đưa rejected record thành asset rồi giấu bằng filter UI.

## 7. Thêm Plugin

1. Tạo gói dưới `plugins/<tool>/`, manifest và schema tham số cố định.
2. Hiện thực preflight/execute/parser theo BasePlugin; đọc input qua InputReader, chạy CLI qua ToolRunner hoặc gọi API qua HttpTransport được cấp; parser đọc raw qua EvidenceReader.
3. Thêm fixture raw thành công, rỗng, sai format, partial và lỗi; fixture chỉ chứa dữ liệu giả.
4. Đăng ký factory ở composition root và runtime key ở Worker config.
5. Kiểm tra contract test; bật Plugin trong Pipeline template, không sửa thuật toán Core.

Nếu output khác bốn contract MVP thì dừng ở bước thiết kế contract/projection mới; không công bố capability ready chỉ vì CLI khởi chạy được. MOD-01 là phép kiểm chứng thêm collector có cùng contract; không áp dụng như cam kết không cần migration cho mọi loại dữ liệu.
