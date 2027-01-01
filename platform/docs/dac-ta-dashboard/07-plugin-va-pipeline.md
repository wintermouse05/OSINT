# Kiến trúc Plugin và Pipeline

[Mục lục đặc tả](README.md)

**Phiên bản:** 0.4 · **Ngày:** 06/12/2026 · **Trạng thái:** Mốc Contracts/Core đã kiểm thử giả lập; tích hợp MVP chưa nghiệm thu.

## 1. Khái niệm nền tảng

### 1.1. Module và ranh giới phụ thuộc

Module là một phần phần mềm có trách nhiệm, giao diện công khai và tập dependency xác định. Chia mã thành nhiều thư mục chưa tạo được khả năng tháo lắp nếu các thư mục vẫn import phần cài đặt riêng của nhau.

Core chỉ gọi interface trong `contracts/`. Adapter cơ sở dữ liệu, HTTP framework và công cụ OSINT hiện thực các interface đó. Khi đổi một phần cài đặt nhưng giữ hợp đồng, các phần tiêu thụ hợp đồng không phải sửa thuật toán.

### 1.2. Plugin và Adapter

Plugin là gói tích hợp một công cụ hoặc nguồn dữ liệu; Adapter là phần chuyển giao giữa nền tảng và công cụ đó. Gói chứa manifest, kiểm tra readiness, cách thực thi, parser, schema tham số và fixture. Công cụ Go hoặc Python chạy như process bên ngoài; không phải chuyển toàn bộ mã của công cụ sang TypeScript.

Plugin chuyển định dạng riêng của tool thành record chuẩn. Core kiểm tra record, Scope và Provenance trước khi lưu; Plugin không được ghi bảng `assets` trực tiếp. Cách phân công này giữ cùng một quy tắc dữ liệu khi thay công cụ thu thập.

### 1.3. Pipeline và kiểu dữ liệu

Pipeline là tập step và quan hệ phụ thuộc có hướng, không có chu trình. Mỗi step khai báo input/output contract; Worker chỉ ghép các output có kiểu tương thích vào input. Ví dụ hostname thu từ Subfinder được gộp với hostname từ CT trước khi chuyển sang DNS.

Hai tool đều trả JSON chưa đủ để ghép: JSON có thể chứa subdomain, HTTP response hoặc secret Finding với ý nghĩa khác nhau. Khả năng ghép được xác định bởi schema, phạm vi dữ liệu và trạng thái đầy đủ của output.

## 2. Mục tiêu tháo lắp

| Thao tác | Phạm vi thay đổi dự kiến | Phần phải giữ nguyên |
| --- | --- | --- |
| Thêm collector trả hostname | Gói Plugin, đăng ký package và cấu hình enabled | Thuật toán Core, API route scan, trang Assets và schema asset |
| Thay collector cùng capability | Cấu hình Pipeline và bản khóa version | Input/output contract, Raw Store và Provenance |
| Bỏ một tool khỏi scan mới | Registry enabled và Pipeline template | Dữ liệu scan cũ, report và các tool độc lập |
| Đổi HTTP framework | Backend transport và cấu hình lắp ráp | Core, Plugin, metric và record schema |
| Đổi driver lưu trữ | Infrastructure Adapter và migration liên quan | Interface Repository/Store và logic Plugin |
| Thêm loại dữ liệu chưa có | Contract mới, persistence projection và giao diện tương ứng | Dữ liệu cũ và các Plugin có contract cũ còn tương thích |

Không cam kết tích hợp mọi tool chỉ bằng manifest. Công cụ có output riêng vẫn cần parser/Adapter. Nếu tool sinh loại Finding chưa có trong MVP, phải đặc tả thêm loại dữ liệu đó; không nhét Finding vào hostname hoặc một JSON tùy ý để giữ API có vẻ không đổi.

## 3. Các module và quyền truy cập

| Module | Trách nhiệm | Dependency được phép | Không được làm |
| --- | --- | --- | --- |
| `contracts/` | DTO, schema, enum, BasePlugin và interface port | Các thư viện khai báo schema đã chọn | Import HTTP framework, ORM hoặc Plugin cụ thể |
| `orchestrator/` | Validate plan, Scope, trạng thái, normalize, merge, metric | `contracts/` và thư viện thuần | Import NestJS/Fastify, SQL driver hoặc đường dẫn tool |
| `plugins/<tool>/` | Readiness, thực thi qua Runner, parser riêng | `contracts/`, helper tích hợp công cụ | Gọi Plugin khác, tự enqueue scan, truy cập DB hoặc vượt Scope |
| `infrastructure/` | PostgreSQL Repository, File Store, ProcessRunner | `contracts/` và driver tương ứng | Quyết định nghiệp vụ riêng cho Subfinder/Gitleaks |
| `backend/` | Module/controller NestJS, Fastify transport, validation và điều khiển ứng dụng | NestJS/Fastify, Contract và application service | Chạy CLI hoặc parse raw của tool trong route |
| `worker/` | Khởi tạo dependency, nhận job và chạy Core | Core, Plugin đã đăng ký, Infrastructure | Đưa secret hoặc đối tượng driver vào record output |
| `frontend/` | Màn hình và API client | Hợp đồng API công khai | Import module Worker/Plugin hoặc đọc raw từ filesystem |

Dependency được kiểm tra trong build/lint, không chỉ ghi quy ước. Repository dùng pnpm workspace với package riêng cho các module. Public exports của package và TypeScript project references giới hạn bề mặt import, hỗ trợ build theo ranh giới module. Xem [Node.js Packages](https://nodejs.org/api/packages.html#package-entry-points) và [TypeScript Project References](https://www.typescriptlang.org/docs/handbook/project-references.html). Các cơ chế này không thay thế việc kiểm tra dependency bị cấm trong CI.

```mermaid
graph TD
    Web[Frontend] --> HTTP[HTTP API]
    HTTP --> App[Application Service]
    App --> Core[Orchestrator Core]
    Worker[Worker Entry Point] --> Core
    Worker --> Infra[Infrastructure Adapters]
    Worker --> Registry[Plugin Registry]
    Registry --> Plugin[Tool Plugins]
    Core --> Contract[Contracts và Ports]
    Plugin --> Contract
    Infra --> Contract
```

Người dùng đã chọn Node.js/TypeScript, NestJS với Fastify adapter, React, PostgreSQL, pnpm workspace và Docker Compose ngày 06/12/2026. NestJS quản lý module và dependency injection ở backend; Core và Plugin giữ TypeScript thuần. API và Worker là hai tiến trình riêng trong cùng repository. Các tool không được chuyển thành dịch vụ mạng riêng trong MVP.

## 4. Cấu trúc gói

```text
sources/
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  docker-compose.yml
  contracts/
  orchestrator/
  infrastructure/
  backend/
  worker/
  frontend/
  plugins/
    registry.ts
    subfinder/
      manifest.json
      adapter.ts
      parser.ts
      fixtures/
      contract.test.ts
    crtsh/
    dns/
    httpx/
  pipelines/
    attack-surface.json
  runtime/
```

Đây là cây thiết kế cho MVP; mã nguồn được đặt trong `sources/` theo yêu cầu tổ chức repository. [Mốc Contracts/Core](../../../sources/README.md) đã có workspace, hai Plugin mock và composition root tại worker/src/index.ts. Các Adapter thật, API/UI, Docker Compose và queue PostgreSQL trong cây vẫn chờ triển khai. Registry là điểm đăng ký các gói tin cậy trong build, không phải tập nhánh nghiệp vụ `if tool_id == ...` trong Core. Danh sách enabled chỉ tham chiếu ID đã đăng ký; frontend không gửi đường dẫn module để dynamic import.

Mỗi thư mục ứng dụng/module tham gia workspace có `package.json` và dependency công khai riêng. Cấu hình workspace không đưa `runtime/` thành package. Dependency của Core/Plugin không được kéo ngược các package backend/frontend; việc dùng chung TypeScript không làm các package được phép import phần cài đặt riêng của nhau.

Mỗi tool có `runtime_key` trỏ cấu hình executable hoặc môi trường riêng ở Worker. Tool Python có thể dùng môi trường dependency riêng; path nằm trong cấu hình quản trị, không trong request. ProcessRunner dùng argv và stream file; Raw Store, timeout, cancel và secret binding vẫn do nền tảng kiểm soát.

## 5. Manifest và hợp đồng Plugin

Manifest mẫu chỉ để minh họa hợp đồng:

```json
{
  "id": "subfinder",
  "plugin_version": "1.0.0",
  "plugin_api_version": "1",
  "display_name": "Subfinder",
  "role": "collection",
  "input_contract": "domain_seed/v1",
  "output_contract": "hostname_set/v1",
  "required_actions": ["passive_collection"],
  "runtime_key": "subfinder-cli",
  "parameter_schema_id": "subfinder-options/v1",
  "accepts_incomplete_input": false
}
```

`plugin_version` nhận diện mã Adapter/parser của nhóm. `binary_version` của executable là thông tin riêng, được đo tại preflight và lưu trong tool run. `plugin_api_version` quy định vòng đời BasePlugin. Đổi binary không tự được coi tương thích với parser cũ.

| Hợp đồng BasePlugin | Input | Output và trách nhiệm |
| --- | --- | --- |
| `descriptor` | Không có dữ liệu scan | Manifest và schema đã đăng ký |
| `preflight` | Runtime/config reference không chứa secret trực tiếp | Readiness, binary version, capability và lỗi cấu hình |
| `execute` | ScanContext, input refs, InputReader, ToolRunner, HttpTransport, RawSink, CancellationToken | ExecutionResult và artifact refs; không trả stream chưa quản lý |
| `normalize` | Artifact refs và input metadata | Record chuẩn theo output contract, reject/warning có vị trí |
| `execution_result` | Kết quả process hoặc API call | Status, timeout, exit code, version, complete/truncated và artifact refs |

Tên `normalize` giữ theo hợp đồng ở tài liệu 03: ở Plugin là parse định dạng riêng; ở Core là canonicalize record và kiểm tra Scope. Cả hai bước có version độc lập. Plugin không cần biết DB đang dùng driver nào hoặc API dùng framework nào.

| Port | Trách nhiệm nền tảng |
| --- | --- |
| `ToolRunner` | Cấp process, argv, environment allowlist, timeout, cancel và stream |
| `InputReader` | Đọc record từ ref đầu vào được cấp cho step, kiểm tra hash/schema/scan/Scope fingerprint |
| `HttpTransport` | Gọi operation đã đăng ký, kiểm tra endpoint/quyền kết nối, deadline, byte cap và ghi raw |
| `EvidenceStore` | Cấp RawSink, finalize file, hash và đọc artifact được cấp quyền |
| `ResultSink` | Validate record, canonicalize, kiểm tra Scope và lưu projection/Provenance |
| `ScanRepository` | Ghi trạng thái, plan snapshot và tool run trong transaction |
| `Clock` | Timestamp UTC và duration monotonic để test được |

Plugin chỉ được cấp các capability cần thiết. JSON Schema kiểm tra payload lúc chạy; TypeScript type không thay thế runtime validation cho output từ tool hoặc API. Tham khảo [JSON Schema Reference](https://json-schema.org/understanding-json-schema/reference).

## 6. Các kiểu dữ liệu ghép trong MVP

| Contract | Nội dung | Nơi tiêu thụ |
| --- | --- | --- |
| `domain_seed/v1` | Root domain, Scope fingerprint và scan context bất biến | Collection Adapter |
| `hostname_set/v1` | Hostname đã canonicalize và refs nguồn | Core merge, DNS Adapter |
| `dns_observation/v1` | Hostname, record/outcome, địa chỉ và evidence refs | HTTP guard và HTTP Adapter |
| `http_observation/v1` | URL, connected IP, response/outcome, evidence refs | Asset projection, biểu đồ và báo cáo |

Output giữa step truyền bằng reference tới artifact/result đã lưu, không đưa hàng chục nghìn hostname trực tiếp vào payload hàng đợi. Reference có contract ID, schema version, scan ID, step/run tạo ra nó, Scope fingerprint, record count, complete/truncated và hash khi tham chiếu artifact.

Normalized output và union được lưu thành derived artifact có hash, tách khỏi raw gốc như tài liệu 03. Core merge có step state nhưng không được tính là tool run. Mỗi record trong union giữ evidence refs về các collector đã đóng góp, để Plugin sau không cần tự truy vấn bảng của Plugin trước.

Không chấp nhận reference từ scan khác hoặc Scope khác chỉ vì schema trùng. Mọi observation mới giữ upstream refs và artifact của chính nó. Ghép nhiều nguồn giữ lineage về từng collector, không thay tất cả source thành tên step merge.

Contract có major version trong ID. Engine chỉ nhận version được hỗ trợ; không tự đoán cách đổi v2 thành v1. Muốn chuyển kiểu cần transformer đã đăng ký và kiểm thử. MVP chưa đăng ký contract Finding của Gitleaks hoặc candidate phishing; các loại này cần đặc tả bổ sung trước khi đưa vào UI.

## 7. Pipeline template

```mermaid
graph LR
    Seed[domain_seed] --> Subfinder[Subfinder]
    Seed --> CT[crt.sh]
    Subfinder --> Union[Core merge hostname_set]
    CT --> Union
    Union --> DNS[DNS Plugin]
    DNS --> HTTP[HTTP Plugin]
    HTTP --> Assets[Asset Projection]
    Union --> Assets
    DNS --> Assets
```

Template rút gọn dưới đây mô tả dependencies, không phải dữ liệu đầu vào tùy ý từ trình duyệt:

```json
{
  "id": "attack-surface",
  "version": "1.0.0",
  "steps": [
    {"id": "collect-subfinder", "plugin_id": "subfinder", "input_from": "seed"},
    {"id": "collect-ct", "plugin_id": "crtsh", "input_from": "seed"},
    {
      "id": "merge-hostnames",
      "operation": "core.merge-hostnames/v1",
      "input_from": ["collect-subfinder", "collect-ct"],
      "dependency_policy": "allow_partial_union"
    },
    {"id": "resolve-dns", "plugin_id": "dns", "input_from": "merge-hostnames"},
    {"id": "probe-http", "plugin_id": "httpx", "input_from": "resolve-dns"}
  ]
}
```

Trong template này mọi step xuất một contract; `input_from` có nghĩa nối output đó sang input step kế tiếp. `seed` là context của scan, không phải Plugin. `core.merge-hostnames/v1` là thao tác Core đã đăng ký với input nhiều `hostname_set/v1`, không phải executable hoặc biểu thức người dùng cung cấp.

Compiler chỉ giữ collector được người dùng chọn và các enrichment được bật, điều chỉnh cạnh rồi validate plan. Plugin version và contract version được resolve từ registry, ghi vào plan đã khóa; ví dụ rút gọn không thay snapshot đầy đủ này.

API MVP vẫn nhận `collection_tool_ids` và cờ DNS/HTTP theo tài liệu 04. Không mở workflow editor, upload Plugin hoặc API nhận DAG tùy ý. Backend biên dịch lựa chọn thành plan; thuật toán thực thi plan không viết riêng cho từng tool ID.

MVP thực thi các step lần lượt theo thứ tự topo có quy tắc ổn định. Hai collector không phụ thuộc nhau trong đồ thị nhưng chưa có nghĩa chúng chạy đồng thời. Giữ giới hạn một scan active đã đặc tả.

## 8. Validation và lỗi phụ thuộc

Trước khi enqueue, kiểm tra ID step duy nhất, mọi reference tồn tại, không có chu trình, Plugin/capability/version phù hợp, schema nối được, action được Scope cho phép và parameter đúng allowlist. Plan không hợp lệ trả lỗi trước khi tạo tác vụ mạng.

Core merge chờ các collector cha terminal. Nếu một collector thành công còn một collector lỗi, merge có thể tạo union một phần và giữ danh sách nguồn thiếu. Nếu không có collector thành công, merge và enrichment phụ thuộc bị skipped với lý do rõ. Collector thành công với tập rỗng vẫn là kết quả hợp lệ.

Các step khác mặc định cần cha thành công. Output incomplete chỉ được đưa tiếp khi capability có `accepts_incomplete_input=true` và các record còn hợp lệ đã được kiểm tra; lineage và trạng thái incomplete phải truyền tới kết quả sau. Adapter DNS/HTTP có thể nhận tập hostname một phần đã được Core cho phép, nhưng không biến scan thành complete hoặc metric thành phép đo đầy đủ.

Manifest DNS và HTTP của template MVP đặt `accepts_incomplete_input=true`; tham số này không bỏ qua kiểm tra Scope hoặc schema. Collector không nhận output union nên giữ `false` như manifest Subfinder minh họa. Dữ liệu incomplete vẫn được gắn cảnh báo xuyên suốt Pipeline.

Lỗi của một Plugin không dừng nhánh độc lập. Các lỗi lưu raw/DB, hủy, deadline và thu hồi Scope vẫn theo quy tắc toàn scan tại tài liệu 02/06. Plugin không được tự retry toàn step ngoài policy đã khóa trong plan.

## 9. Version, bật tắt và dữ liệu lịch sử

Scan lưu Pipeline ID/version, plan snapshot/hash, registry revision, Plugin/API/record schema version và binary version từng run. Cấu hình thay đổi không làm scan cũ resolve sang Plugin mới.

Bỏ tool khỏi registry enabled ngăn dispatch mới của tool đó. Không gỡ runtime đang có process chạy; người vận hành hủy rồi chờ đóng artifact. Scan queued trỏ tới version không còn khả dụng ghi run lỗi `PLUGIN_VERSION_UNAVAILABLE`; nhánh độc lập có thể tiếp tục và scan kết thúc theo quy tắc partial/failed.

Đọc asset/report cũ không cần import lại Plugin cũ; dùng normalized data và snapshot đã lưu. Dữ liệu/evidence cũ không bị xóa khi disable một Plugin. Cần xử lý schema mới bằng version/migration rõ ràng, không rewrite record cũ khi mở trang lịch sử.

## 10. Tiêu chí nghiệm thu khả năng tháo lắp

| ID | Phép kiểm chứng | Điều kiện đạt |
| --- | --- | --- |
| MOD-01 | Thêm Plugin collector giả lập trả `hostname_set/v1` | Chỉ thêm gói, đăng ký và cấu hình; không sửa Core, route API, trang Assets hoặc migration |
| MOD-02 | Thay Subfinder bằng collector cùng contract trong template | Pipeline ghép được; Raw Store và Provenance giữ đúng nguồn mới |
| MOD-03 | Disable một collector và mở scan/report lịch sử | Dữ liệu cũ còn đọc được; scan mới không chọn tool bị disable |
| MOD-04 | Ghép output sai type, sai schema major hoặc sai scan ID | Compiler/guard từ chối trước khi Plugin con thực thi |
| MOD-05 | Một collector timeout | Nhánh độc lập còn chạy; merge/skip/partial đúng policy, không gán lỗi thành tập rỗng |
| MOD-06 | Registry hoặc template đổi khi scan queued | Snapshot không đổi; version thiếu có mã lỗi, không tự thay tool |
| MOD-07 | Plugin import Core/ORM/HTTP framework hoặc Plugin khác | Kiểm tra dependency trong build/CI không đạt |
| MOD-08 | Chạy Core với Repository, Store và Runner giả lập | Unit/contract test không cần web server, PostgreSQL hoặc CLI thật |

Các tiêu chí trên là yêu cầu kiểm thử khi hiện thực. Bộ đặc tả hiện chưa chứng minh các phép kiểm chứng đã đạt.
