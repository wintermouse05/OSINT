# DD-07 — Triển khai và kiểm chứng

[Mục lục Detail Design](README.md)

## 1. Process và volume

```mermaid
graph LR
    Browser[Browser trên máy lab] --> Local[127.0.0.1:8080]
    Local --> API[NestJS và React static]
    API --> DB[PostgreSQL]
    Worker[Node.js Scan Worker] --> DB
    Worker --> Tool[CLI/API qua Adapter]
    Worker --> Raw[Artifacts RW]
    Raw --> API
    Worker --> Control[Control heartbeat]
    Control --> API
    API --> Reports[Report Store RW]
    Migrate[Migration process] --> DB
```

| Service | Khởi động và trách nhiệm | Mount/port |
| --- | --- | --- |
| db | Database sẵn sàng trước migrate | Volume DB riêng, không publish cổng host |
| migrate | Chạy migration có version một lần | DB credentials cho migration; hoàn tất trước API/Worker |
| api | NestJS/Fastify và React build; render thread khi export | Artifacts/control read-only, Report Store read-write; chỉ web loopback |
| worker | Một process Node.js, lock phiên, queue và CLI supervision | Artifacts/control read-write; provider config riêng; không publish port |

React build là một bước trong build image API, không phải web server thứ hai khi chạy MVP. Backend/Worker dùng cùng lockfile, Contracts, registry build và Pipeline template. Docker Compose không cấu hình scale nhiều Worker hoặc tự nối dịch vụ vào LAN.

Worker chạy Linux container, không dùng privileged hoặc Docker socket. Môi trường tool Python đặt riêng theo runtime key; Node chỉ bọc CLI/API. Chưa có Runner mở container tùy ý theo dữ liệu web.

## 2. Cấu hình

| Nhóm | Biến/cấu hình | Quy tắc |
| --- | --- | --- |
| HTTP | Bind host/port, allowed Host/Origin | Origin công bố 127.0.0.1:8080; không wildcard |
| Database | DATABASE_URL | Secret chỉ cục bộ, không log/commit; user ứng dụng không superuser |
| Store | RAW_STORE_DIR, REPORT_STORE_DIR, CONTROL_DIR | Root được cấp qua volume; không path từ request |
| Registry | Plugin IDs/version, runtime key, template version | Cấu hình quản trị, có fingerprint không chứa secret |
| Limits | Queue 10, scan 1.800 giây, run 300 giây, raw 50 MiB | Cấu hình được snapshot; thay đổi không sửa scan cũ |
| Heartbeat | Interval 5 giây, freshness 15 giây | Không dùng heartbeat làm quyền tự giành scan |
| Provider | Secret binding, source/quota profile | Chỉ Worker có giá trị key; API chỉ thấy readiness |

`.env.example` là tên biến và placeholder, không mật khẩu mẫu dùng chung. Các giá trị bí mật thật được tạo/cấp trong môi trường lab. API không mount provider secrets dù cùng tài khoản OS đang vận hành.

## 3. Build và dependency

pnpm workspace khai báo từng package theo cây ở tài liệu 07 cấp HLD. Contracts không import backend/ORM; Core/Plugin không import NestJS. CI kiểm tra import graph và public exports, không chỉ nhìn thư mục. Không cho plugin này đọc parser nội bộ của plugin khác.

Khóa phiên bản Node/dependency/binary sau kiểm tra tương thích; lưu pnpm lockfile và image/tool version. Bản thiết kế không dùng số phiên bản giả hoặc khẳng định bản mới nhất tương thích khi chưa cài. Source code triển khai sau đó phải dùng comment tiếng Việt theo AGENTS.md.

## 4. Kế hoạch kiểm thử

| Tầng | Fixture hoặc môi trường | Phép kiểm chứng |
| --- | --- | --- |
| Schema | Manifest/record/ref JSON hợp lệ và không hợp lệ | Reject trường lạ, contract major sai, HTTP outcome/code mâu thuẫn; A/AAAA sai định dạng/address family và CNAME sai cú pháp |
| Unit Core | Clock/Runner/Repository giả lập | Compile DAG, Scope, trạng thái, merge và metric không cần web/DB |
| Plugin contract | Raw fixture theo version tool; InputReader/HttpTransport giả lập | Thành công, rỗng, sai format, partial, source lỗi; execute downstream đọc input/gọi HTTP qua port mà không cần Store/DB cụ thể |
| Integration DB | PostgreSQL test database dùng một schema riêng | Claim chỉ nhận session, trả scan/epoch sau commit hoặc null; idempotency, queue capacity, owner epoch, FK cùng scan, cancel/finalize race |
| Integration Store/Runner | Filesystem test và process con kiểm thử | Backpressure, byte cap, signal tới process group, orphan và hash mismatch |
| API | NestJS/Fastify test server | DTO/status code, Origin/Host, pagination, replay key, không lộ secret |
| UI/E2E | API và Plugin giả lập | Active version null vẫn cập nhật asset/detail/metric; dừng polling khi ẩn/terminal, không để response provisional ghi đè snapshot cuối; route/filter, lỗi mạng, cancel, export, deep link |
| Lab network | DNS/HTTP target được cấp quyền | SEC-02–SEC-04 ở tầng kết nối; không chỉ mock parser |

Schema/fixture có thể kiểm tra ngay trên tài liệu. Các tầng sau chỉ được ghi đạt khi có source và kết quả chạy; không suy test phần mềm đạt từ việc Markdown/JSON hợp lệ.

Contract test InputReader phải từ chối ref không được cấp cho step, ref khác scan/Scope fingerprint và hash/schema mismatch trước khi trả record. Contract test HttpTransport phải kiểm tra operation chưa đăng ký, endpoint provider ngoài allowlist, deadline/abort và byte cap dùng chung trong run; raw được finalize trước parser. Kiểm chứng guard HTTP probe tại kết nối vẫn thuộc Lab network, không được thay bằng transport giả lập. Kiểm chứng DB phải xác nhận owner chưa được trả khi claim rollback và owner sai session/epoch không ghi được kết quả.

Kiểm thử API/DB cho lượt cập nhật Scope và replay phải bao gồm các trường hợp sau:

- Hai PATCH Scope cùng expected_scope_version chạy đồng thời: một trả 200 với version tăng một, một trả 409 và không ghi dữ liệu; Scope thiếu field hoặc thiếu version trả 422. PATCH không đổi giá trị sau canonicalize giữ version/timestamp; sửa name riêng giữ Scope/version.
- Thu hẹp khi scan queued/running/cancelling được nhận ngay; mở rộng action/hostname/private CIDR, đổi metadata khác hoặc archive bị từ chối. Kiểm tra một CIDR con được chấp nhận và một CIDR rộng hơn bị chặn; Worker không dispatch bước mới theo quyền đã thu hồi. UI gặp conflict phải giữ draft và chờ xác nhận, không retry với version tự thay.
- Scan đã commit nhưng client mất response: replay cùng key/payload vẫn trả 200 cùng ID khi Worker heartbeat cũ, registry không khớp, tool đã gỡ, Scope đổi hoặc queue đầy. Cùng key khác payload trả 409 trước readiness; DB không truy cập được trả 503. Request key mới vẫn phải qua toàn bộ admission checks.

Các trường hợp trên là kế hoạch kiểm thử khi có API/Repository/UI; việc sửa văn bản chưa chứng minh transaction hoặc hành vi runtime đã đạt.

## 5. Truy vết thiết kế và yêu cầu

| Yêu cầu | Thiết kế chịu trách nhiệm | Kiểm chứng tương ứng |
| --- | --- | --- |
| WEB-01–WEB-06 | DD-03/04: project, Scope, snapshot | AC-01–AC-02, SEC-07 |
| WEB-07–WEB-12 | DD-01/02/03: registry, compiler và enqueue | AC-03–AC-04, MOD-04/06 |
| WEB-13–WEB-17 | DD-02/03: run, cancel, recovery | AC-05, AC-09–AC-10, AC-16 |
| WEB-18–WEB-23 | DD-01/03/04/06: projection và query | AC-06–AC-08, AC-15, SEC-02–SEC-05 |
| WEB-24–WEB-26 | DD-06/05 và metric cấp HLD | Fixture union/overlap, error N/A và chart/table parity |
| WEB-27–WEB-28 | DD-06: model, artifact và report publication | AC-11–AC-14, SEC-05–SEC-06 |
| WEB-29–WEB-32 | DD-01/02 và ranh giới package | MOD-01–MOD-08 |
| WEB-33–WEB-34 | DD-02/04/05: step status và coverage | AC-17–AC-18; WP-00/01/04/05 |
| WEB-35 | DD-01/04/05: safe parameter schema và form | AC-19, MOD-01; WP-01/05 |
| WEB-36–WEB-37 | DD-02/03/04/05: health/queue và event | AC-20–AC-21; WP-02/04/05 |
| WEB-38 | DD-02/03/04/05 và biên đo tài liệu 05 | AC-22; WP-01/03/04/05 |
| WEB-39–WEB-40 | DD-03/04/05/06: diagnostic và evidence verification | AC-23–AC-24; WP-03/05/07 |
| NFR local/resource | DD-04/05/07 | SEC-01, API P95 và memory/timeout measurement |

Mã AC/SEC tham chiếu [nghiệm thu MVP](../06-an-toan-va-nghiem-thu.md); MOD tham chiếu [Plugin/Pipeline](../07-plugin-va-pipeline.md). Không tạo tập ID nghiệm thu khác mang ý nghĩa gần giống mà không có mapping.

## 6. Design review trước triển khai

| Hạng mục | Điều kiện đủ để bắt đầu code phần tương ứng |
| --- | --- |
| Contracts | Schema/type/interface có tên, version, error và fixture rõ |
| Pipeline/Worker | Có thuật toán compile, merge, quyền chạy, cancel và recovery |
| Database | Kiểu/nullability/key/index và transaction boundary không mâu thuẫn |
| Backend | Controller/service/port và error mapping khớp API Contract |
| Frontend | Route/state/query key và thao tác idempotent/cancel/export có định nghĩa |
| Artifact/report | Đã xác định hash, lineage, publication và lỗi file/DB |
| Network | Capability HTTP chưa bật nếu chưa có kết quả kiểm chứng guard tại kết nối |

Các điểm cần thực chứng ở giai đoạn code: phiên bản binary phù hợp parser, guard HTTP theo DNS/địa chỉ kết nối, tài nguyên máy lab và dependency compatibility. Chúng không ngăn viết Core bằng fixture, nhưng ngăn tuyên bố tích hợp tool thật đã hoàn thành.

## 7. Thứ tự thực hiện sau review

Kế hoạch có thứ tự và dependency hiện hành ở [WP-00–WP-08](../08-ke-hoach-trien-khai.md), thay cho việc khởi tạo lại Contracts/Core đã có. DD-07 giữ trách nhiệm cấu hình và phương pháp kiểm chứng; trạng thái mỗi gói công việc được cập nhật trong kế hoạch để không có hai danh sách tiến độ độc lập.

Việc review tài liệu, viết source, chạy test giả lập và thực nghiệm OSINT là bốn mốc khác nhau. Chưa thay trạng thái task triển khai hoặc thực nghiệm chỉ vì bộ Detail Design đã được soạn.

## 8. Kiểm chứng phần bổ sung vận hành

Database integration kiểm append event cùng commit/rollback của state, event_key chống lặp khi replay, cursor phân trang qua restart và row lock scan để sequence theo thứ tự commit của cùng scan. Scope PATCH không lấy thêm khóa scan; Worker ghi SCOPE_REVOKED sau khi quan sát quyền mới. Gửi hai admission tại ngưỡng 10 queued để xác nhận count và insert được serialize. Mô phỏng DB unavailable để xác nhận health/queue không trả dữ liệu thành công giả.

API/component test dùng fixture tách biệt: failed collectors với merge skipped, cancel trước merge, merge succeeded rồi enrichment failed, HTTP năm hostname được kiểm tra nhưng không có response, HTTP chưa yêu cầu và toàn bộ đích blocked. Runtime test có duration=0/null và run lỗi có elapsed. Form test thêm collector với schema hợp lệ mà không sửa page; schema unsupported bị disable và backend từ chối field lạ/secret. Từng fixture có expected DTO, không kiểm bằng nhãn màu đơn thuần.

Store/report integration cố ý xóa/đổi file sau terminal rồi kiểm cache/event cập nhật, expected hash và report cũ không đổi; lần export sau không tin cache verified cũ. Diagnostic test dùng failed/cancelled không asset và queued cancel có timeline nhưng không raw; active chưa được export. Truy vấn evidence/event chỉ trả allowlist, không raw path/token giả. Kiểm chứng payload HTML/JSON cùng snapshot cho cả results và diagnostic. Kết quả từng ca AC-17–AC-24 được lưu khi triển khai; chưa ghi đạt từ lần cập nhật tài liệu này.
