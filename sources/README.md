# OSINT Platform — Sources

Mã nguồn triển khai theo [Detail Design](../platform/docs/dac-ta-dashboard/detail-design/README.md). Đã có workspace TypeScript, Contracts, Pipeline Compiler, collection executor, hai Plugin giả lập và dashboard React. Các hostname trong fixture dùng domain tài liệu `example.test`; demo không gọi mạng hoặc CLI tới mục tiêu.

## 1. Thành phần

Contract là cấu trúc dữ liệu được kiểm tra lúc chạy. Plugin parse format riêng rồi Core canonicalize, kiểm tra Scope và giữ Provenance khi merge. Worker ở mốc này là composition root chạy fixture; chưa có tiến trình nhận queue PostgreSQL.

| Package | Nội dung hiện có |
| --- | --- |
| `contracts/` | Bốn schema record Core, BasePlugin/port; HTTP v1.1 có public export riêng với schema/type/validator và tham số công khai |
| `orchestrator/` | Scope hostname, compiler, plan hash, snapshot bất biến, collection executor, merge và metric |
| `infrastructure/` | Adapter bộ nhớ/fixture và migration/Repository PostgreSQL, lease, queue, projection, event/evidence/report metadata |
| `plugins/mock-alpha/` | Collector trả JSONL, parser riêng và raw fixture |
| `plugins/mock-beta/` | Collector trả CSV một cột, parser riêng và raw fixture |
| `worker/` | Đăng ký factory/version, lắp port, CLI demo và xuất fixture giao diện từ Core |
| `frontend/` | Dashboard React/Vite, React Router, TanStack Query; adapter demo trên trình duyệt và client HTTP tách riêng |
| `backend/` | Package skeleton, chưa có NestJS server; Repository PostgreSQL ở Infrastructure chưa nối API |

```mermaid
flowchart LR
    Seed[Domain seed] --> A[Mock Alpha JSONL]
    Seed --> B[Mock Beta CSV]
    A --> Raw[MemoryEvidenceStore]
    B --> Raw
    Raw --> Parse[Parser của từng Plugin]
    Parse --> Guard[Canonicalize và Scope]
    Guard --> Union[Merge và Provenance]
    Union --> Metrics[Union, contribution và overlap]
```

InputReader giới hạn ref theo step, scan và Scope fingerprint; Store kiểm tra hash trước đọc. Core chỉ sử dụng các port từ Contracts. Script kiểm tra dependency và AST import chặn Core kéo framework/DB/Plugin, Plugin gọi Plugin khác, deep import và relative import vượt package.

Các adapter trong bộ nhớ phục vụ kiểm thử. Chúng lưu byte/envelope trong RAM và chưa cung cấp persistence, stream file lớn, transaction, process group hoặc network guard tại kết nối. CollectionPipelineExecutor chưa chạy enrichment; capability đó trả lỗi khi được đưa vào executor hiện tại. Scope trong mốc này kiểm tra tên/action/CIDR syntax; kiểm chứng private network và DNS rebinding thuộc mốc tích hợp DNS/HTTP.

## 2. Môi trường

Đã build và kiểm thử trên Node.js `22.22.1`, pnpm `10.34.9`, TypeScript `5.9.3`, Ajv `8.20.0` và ajv-formats `3.0.1`. `.node-version` ghi runtime đã dùng; package.json giới hạn Node major 22. Dependency trực tiếp được khóa version và pnpm-lock.yaml giữ dependency graph.

Các lệnh dưới chạy từ thư mục gốc repository sau khi đã có Node.js 22.22.1 và npm:

```bash
cd sources
npm exec --yes --package=pnpm@10.34.9 -- pnpm install --frozen-lockfile --ignore-scripts
npm exec --yes --package=pnpm@10.34.9 -- pnpm check
npm exec --yes --package=pnpm@10.34.9 -- pnpm demo
```

`cd sources` chuyển vào workspace. `npm exec` tải và chạy đúng pnpm được chỉ định bởi `--package`; `--yes` chấp thuận việc tải package, `--` phân cách tham số npm với lệnh pnpm. Không cần cài pnpm toàn cục.

`install --frozen-lockfile` cài đúng graph đã khóa và báo lỗi nếu manifest lệch lockfile. `--ignore-scripts` không chạy lifecycle script của dependency; bộ dependency hiện tại không cần script cài đặt. Lần cài đầu cần truy cập npm registry.

`check` kiểm tra ranh giới package, đối chiếu schema/fixture với tài liệu, build bằng TypeScript project references rồi chạy Node test runner. `demo` chạy bản build của Worker composition root; cần chạy check hoặc build trước. Build tạo `dist/` và tsbuildinfo trong từng package; các file này cùng node_modules đã được bỏ qua bởi Git.

### 2.1. Chạy dashboard

Sau bước install ở trên, chạy tại `sources/`:

```bash
npm exec --yes --package=pnpm@10.34.9 -- pnpm dev
```

`dev` khởi động Vite ở `http://127.0.0.1:8080`. Mở URL này trên trình duyệt của máy lab; dừng server bằng Ctrl+C tại terminal đang chạy. Server chỉ bind loopback và báo lỗi nếu port đang dùng. Hướng dẫn các trang và giới hạn của bản demo ở [frontend/README.md](frontend/README.md).

Dashboard hỗ trợ tạo project, sửa Scope có version conflict, archive, tạo/theo dõi/hủy scan giả lập, lọc/phân trang assets, xem Provenance, so sánh metric và tạo/tải snapshot HTML/JSON. Giao diện luôn có nhãn demo; Subfinder/crt.sh và DNS/HTTP chưa tích hợp được hiển thị unavailable.

### 2.2. Build và kiểm thử giao diện

```bash
npm exec --yes --package=pnpm@10.34.9 -- pnpm build
npm exec --yes --package=pnpm@10.34.9 -- pnpm test:ui
```

`build` chạy TypeScript project references và tạo bản static production tại frontend/dist. `test:ui` dùng Playwright với Chrome đã cài trên máy, tự mở server loopback cho kiểm thử rồi dừng server khi kết thúc. Cần để port 8080 trống. Playwright kiểm tra luồng thao tác và responsive, không chạy tool OSINT thật.

## 3. Kết quả demo

Alpha có ba hostname distinct, một occurrence trùng sau canonicalize, một wildcard và một tên ngoài Scope. Beta có ba hostname distinct. Kết quả hợp nhất:

| Chỉ số | Giá trị fixture |
| --- | --- |
| Union | 4 hostname |
| Shared | 2 hostname |
| Unique contribution | Mỗi collector 1 hostname |
| Pairwise overlap | 50% |
| Provenance của api.example.test | 3 ref, gồm hai occurrence Alpha và một Beta |

Đây là kết quả giả lập để kiểm chứng thuật toán, không phải số liệu thực nghiệm CS2 hoặc kết quả tích hợp Subfinder/crt.sh.

## 4. Kiểm chứng

Ngày 06/12/2026: TypeScript build đạt, dependency/import của tám package đạt, bốn schema cùng bộ fixture khớp byte với Detail Design và 59 test case đạt.

| Nhóm | Số test | Phạm vi |
| --- | --- | --- |
| Contracts | 26 | 9 payload hợp lệ, 17 payload bị từ chối; gồm DNS address family |
| Compiler/Scope | 16 | Hash, plan bất biến, topo, prune, chu trình, contract/action và parameter |
| Pipeline | 10 | Merge/metric, partial, parser lỗi, timeout fixture, rỗng, cancel, limit và thêm collector |
| Store/InputReader | 5 | Byte cap, finalize, hash mismatch, quyền đọc ref và Provenance cùng scan/run |
| Dependency | 2 | Graph hiện tại và các import bị cấm |
| UI/E2E Chrome | 7 | Tạo project/scan, dữ liệu active, cancel, lọc/pagination/provenance/deep link, hai tab Scope, archive, export và mobile |

Timeout trong fixture là outcome mô phỏng; chưa chứng minh CLI thật được dừng. Các ca kiểm thử bền vững về claim, idempotency, version PATCH, queue và recovery vẫn chờ Repository PostgreSQL. Các port Repository/HTTP đã có interface; chưa có PostgreSQL Repository hoặc HttpTransport gọi mạng.

Phạm vi của đoạn trên là mốc fixture ngày 06/12/2026. WP-02 ngày 12/12 đã bổ sung [Repository PostgreSQL](infrastructure/README.md), 28/28 integration test DB thật và 125/125 unit/contract test đạt, cùng build/dependency/schema checks. Đã kiểm transaction, Scope PATCH, capacity/idempotency, lease/epoch, race, projection/Provenance, metadata report và restart. Chưa có HttpTransport gọi mạng, File Store hoặc process Worker nhận queue thật; frontend vẫn dùng Gateway demo/API fixture như trước.

Giao diện đã build production và bảy test E2E đạt ngày 06/12/2026. Dữ liệu demo được lưu riêng trên trình duyệt, không phải persistence PostgreSQL. Kiểm tra version giữa hai tab của demo dùng Web Locks khi trình duyệt hỗ trợ; không thay phép kiểm chứng transaction DB. Thời gian tool chưa có số đo nên UI giữ Chưa đo/N/A.

Ngày 12/12/2026, WP-00/01 bổ sung step/coverage/diagnostic và [HTTP Contracts v1.1](contracts/http-schemas/README.md). Mốc này ghi nhận 125 test Node và 23 E2E Chrome đạt, cùng TypeScript/Vite build và dependency/schema checks. Đây là kiểm chứng Core/contract/demo và API intercept; tại mốc WP-01 chưa có API server, PostgreSQL Repository hoặc Worker nhận queue thật. [Bằng chứng WP01](../data/platform/verification/WP01/README.md) phân biệt các phạm vi này; Repository được bổ sung ở WP-02 nêu trên.

## 5. Đồng bộ tài liệu

Schema runtime nằm trong `contracts/schemas/`, fixture trong `contracts/fixtures/contracts.json`. Nguồn đặc tả tương ứng ở [schemas của Detail Design](../platform/docs/dac-ta-dashboard/detail-design/schemas/README.md). Khi thay contract, cập nhật hai nơi cùng lượt; `check:schemas` báo lỗi nếu nội dung lệch. Schema được nạp cục bộ, không resolve URI qua Internet.

Đường dẫn mã nguồn sử dụng `sources/` theo yêu cầu tổ chức repository; `platform/docs/` tiếp tục chứa thiết kế. Public exports và project references của từng package nằm trong manifest/tsconfig riêng. Raw fixture là dữ liệu giả được version control; raw thu thật, secret, runtime và build output không được đưa vào các thư mục fixture này.
