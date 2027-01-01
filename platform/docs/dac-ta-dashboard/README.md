# Đặc tả OSINT Dashboard

**Phiên bản:** 0.9 · **Ngày:** 12/12/2026 · **Trạng thái:** Detail Design 0.6 và kế hoạch WP-00–WP-08; MVP tích hợp chưa nghiệm thu. 59 test Core/Contracts và 7 E2E demo là kết quả ngày 06/12/2026.

## 1. Phạm vi

Bộ tài liệu đặc tả web phục vụ tạo case, chạy công cụ, quản lý kết quả OSINT, so sánh và xuất báo cáo. Người dùng đã xác nhận phương thức sử dụng: **chạy cục bộ trên một máy lab, một người vận hành**. Quyết định này không đồng nghĩa chấp thuận mở dịch vụ ra LAN hoặc Internet.

Năm nhóm chức năng được yêu cầu đủ để xác định sản phẩm MVP. Để lập trình và kiểm thử nhất quán, cần bổ sung các quy tắc trong bảng sau.

| Nhóm đã có | Quy tắc còn thiếu trong mô tả ban đầu | Nơi đặc tả |
| --- | --- | --- |
| Project/case, domain, công cụ | Quan hệ project/case, Scope, ROE, chuẩn domain và trạng thái sẵn sàng của công cụ | [Yêu cầu](01-yeu-cau.md) |
| Scan, trạng thái, lỗi, lịch sử | Hàng đợi, thành công một phần, hủy, timeout, khởi động lại và chống tạo trùng | [Luồng và màn hình](02-luong-va-man-hinh.md) |
| Asset, IP, DNS/HTTP, nguồn | Nhiều IP, dữ liệu lịch sử, Provenance, Raw Store và lọc dữ liệu ngoài Scope | [Kiến trúc và dữ liệu](03-kien-truc-va-du-lieu.md) |
| So sánh công cụ | Đơn vị so sánh, mẫu số, thời lượng và xử lý công cụ lỗi | [So sánh và báo cáo](05-so-sanh-va-bao-cao.md) |
| Biểu đồ và báo cáo | Dữ liệu nền, ảnh chụp kết quả bất biến, định dạng, dữ liệu nhạy cảm và nội dung thiếu | [So sánh và báo cáo](05-so-sanh-va-bao-cao.md) |
| Xuyên suốt | API, lỗi, phân trang, giới hạn thực thi, bảo vệ localhost và kiểm thử | [API](04-api.md), [Kiểm chứng](06-an-toan-va-nghiem-thu.md) |
| Tách và ghép công cụ | Ranh giới module, Plugin độc lập, contract có version và Pipeline có kiểu | [Plugin và Pipeline](07-plugin-va-pipeline.md) |

## 2. Tech stack đã chọn

Ngày 06/12/2026, người dùng xác nhận chọn stack Node.js + TypeScript, NestJS dùng Fastify adapter, React, PostgreSQL, pnpm workspace và Docker Compose. Đây là quyết định công nghệ của project, không phải yêu cầu bắt buộc trong đề bài. Phương thức chạy cục bộ, một người vận hành và yêu cầu dễ tách/ghép tool đã được xác nhận trước đó.

Việc chọn stack không có nghĩa phần mềm đã được cài đặt, chạy benchmark hoặc hoàn thành các task triển khai. Các giới hạn và tiêu chí kiểm chứng trong bộ đặc tả vẫn cần được thử trên máy lab.

| Nội dung | Phương án sử dụng |
| --- | --- |
| Runtime và ngôn ngữ | Node.js và TypeScript cho ứng dụng, Core, Worker và lớp Adapter |
| Frontend | React với TypeScript; API và bản build giao diện phục vụ qua cùng Origin |
| Backend API | NestJS dùng Fastify adapter; các module Project, Scan, Asset và Report thuộc tầng ứng dụng |
| Cơ sở dữ liệu | PostgreSQL; giữ sáu bảng của S06, bổ sung reports và scan_events, tổng tám bảng nghiệp vụ |
| Thực thi | Worker là tiến trình Node.js riêng; hàng đợi trong PostgreSQL, tối đa một scan chạy tại một thời điểm |
| Tổ chức module | Core, Contracts, Infrastructure và các Plugin độc lập; Pipeline template có version và input/output có kiểu |
| Quản lý repository | pnpm workspace; các package có public exports và dependency được khai báo riêng |
| Triển khai cục bộ | Docker Compose quản lý API, Worker và PostgreSQL; chỉ cổng web được publish lên loopback |
| Thu thập MVP | Hai Adapter: `subfinder` và `crtsh`; `crtsh` là nguồn dữ liệu CT, không tính là một CLI đã tích hợp |
| Bổ sung DNS/HTTP | Hai bước sau thu thập, chỉ chạy khi Scope cho phép; HTTP dùng ProjectDiscovery `httpx` |
| Kết nối trình duyệt | `http://127.0.0.1:8080`, một Origin; trạng thái cập nhật bằng polling |
| Báo cáo MVP | HTML độc lập và JSON từ cùng một snapshot; chưa xuất PDF |
| Tài khoản | Một người vận hành theo tài khoản hệ điều hành; chưa có đăng ký, đăng nhập hoặc phân quyền nhóm |

Không dùng các phiên bản thư viện hoặc cờ CLI chưa kiểm chứng làm hợp đồng cố định. Trước khi cài đặt, ghi phiên bản và khả năng của từng công cụ vào registry; build Worker khóa dependency và lưu thông tin phiên bản trong từng tool run.

NestJS chỉ tổ chức HTTP transport và phần lắp ráp dependency của backend. Core, Contracts và Plugin không import NestJS/Fastify hoặc sử dụng decorator NestJS. Worker Node.js lắp các port và Plugin rồi chạy Core độc lập với web server. Công cụ OSINT giữ runtime riêng và được gọi qua CLI/API; tool Python không cần viết lại bằng TypeScript.

[Detail Design](detail-design/README.md) cụ thể hóa driver `pg`, runtime validation bằng JSON Schema/Ajv, Vite cho React SPA, React Router và TanStack Query. Đây là các quyết định thiết kế được ghi rõ trong DD-ADR, không phải thêm yêu cầu của đề bài. Phiên bản package cần kiểm tra tương thích và khóa trong lockfile khi khởi tạo source. Không bổ sung Redis hoặc một dịch vụ hàng đợi khác vào MVP thay cho hàng đợi PostgreSQL đã đặc tả.

Khả năng tháo lắp được kiểm chứng bằng MOD-01–MOD-08 trong tài liệu 07, không suy từ tên framework hoặc số thư mục. Thêm collector cùng contract phải không đòi sửa Core/API/Assets; loại output mới vẫn cần đặc tả projection và giao diện tương ứng.

## 3. Giới hạn MVP

MVP hỗ trợ case loại `attack_surface` với một root domain. Đây là lát cắt đầu tiên cho CS2. Thu thập passive và kiểm tra trực tiếp DNS/HTTP là hai loại hoạt động khác nhau; giao diện phải thể hiện và kiểm tra quyền riêng.

CS1 cần Adapter Git/secret scan; CS3 cần mô hình candidate, Finding và cảnh báo. Hai nhóm này chưa được triển khai chỉ bằng màn hình asset của MVP. Việc xây dashboard không tự hoàn thành yêu cầu tích hợp 5–15 công cụ hoặc cả ba case trong đề cương.

Scheduler, Diff, Webhook, Admiralty Engine, chia sẻ nhiều người, đăng nhập và PDF không thuộc lần triển khai MVP này. Các yêu cầu của D07/D08 vẫn giữ nguyên trong wiki; bản đặc tả chỉ tách mốc thực hiện, không loại chúng khỏi đề tài. [Kịch bản T1–T2](../kiem-chung-van-hanh.md) được kiểm chứng ở mốc sau MVP.

## 4. Tài liệu

| Tài liệu | Nội dung |
| --- | --- |
| [01 — Yêu cầu](01-yeu-cau.md) | Use case, quy tắc nghiệp vụ và giới hạn MVP |
| [02 — Luồng và màn hình](02-luong-va-man-hinh.md) | Các trang, trạng thái scan/tool run và tương tác |
| [03 — Kiến trúc và dữ liệu](03-kien-truc-va-du-lieu.md) | Các thành phần, BasePlugin, lưu trữ và schema |
| [04 — API](04-api.md) | Endpoint, request/response, lỗi và phân trang |
| [05 — So sánh và báo cáo](05-so-sanh-va-bao-cao.md) | Công thức, bộ số liệu kiểm chứng và export |
| [06 — An toàn và nghiệm thu](06-an-toan-va-nghiem-thu.md) | Scope, thực thi, triển khai cục bộ và kiểm thử |
| [07 — Plugin và Pipeline](07-plugin-va-pipeline.md) | Ranh giới module, BasePlugin, contract, ghép step và tiêu chí tháo lắp |
| [08 — Kế hoạch triển khai](08-ke-hoach-trien-khai.md) | Hiện trạng, chín gói công việc, dependency, tiêu chí done và lộ trình sau MVP |
| [Detail Design](detail-design/README.md) | Bảy thiết kế cấp module: Contracts, Worker, DB, API, frontend, artifact/report và triển khai/kiểm chứng |
| [JSON Schemas](detail-design/schemas/README.md) | Hợp đồng máy đọc được cho manifest, template, artifact ref và bốn loại record MVP |

Tài liệu 01 là SRS; tài liệu 03/07 là HLD; tài liệu 04 là API Contract. Bộ Detail Design xác định interface, thuật toán, transaction và cấu trúc component trước bước dựng skeleton. Không dùng việc đã có HLD làm bằng chứng đã hoàn thành thiết kế chi tiết.

Bản 0.9 bổ sung WEB-33–WEB-40 và AC-17–AC-24: trạng thái từng step, coverage 0/null, form tham số, operations/queue/health, persistent event, runtime, diagnostic report và evidence verification. API view v1.1 là thiết kế cần hiện thực; bốn record contract Core vẫn v1.0. Kế hoạch phân biệt rõ demo hiện có với API/DB/Worker/tool thật còn todo; không tự chuyển trạng thái task wiki.

WP-00 hoàn thành ở tầng demo/UI và [WP-01](../../../data/platform/verification/WP01/README.md) hoàn thành HTTP DTO/validator/registry projection ngày 12/12/2026. Mốc WP-01 ghi nhận 125 test Node và 23 E2E Chrome đạt; API trong E2E vẫn là fixture intercept, chưa nghiệm thu hệ thống tích hợp.

[WP-02](../../../data/platform/verification/WP02/README.md) đã hoàn thành persistence/queue, với 28 integration test trên PostgreSQL 16.16 thật và 125 unit/contract test đạt. Kế hoạch hiện chuyển sang WP-03, File Store/Runner/HttpTransport; API/Worker vẫn cần ghép ở WP-04. Kết quả 23 E2E Chrome phía trên thuộc mốc WP-01, không phải lần chạy mới của WP-02.

## 5. Truy vết yêu cầu hiện có

| Chức năng | Yêu cầu wiki | Task hiện có |
| --- | --- | --- |
| Project/case và Scope | R19, FR-01 | T030 |
| Scan, tool run, lịch sử và lỗi | R20–R21, FR-02–FR-03 | T031 |
| Raw Store, chuẩn hóa và Provenance | R06, R22–R23, FR-04 | T032–T034 |
| Asset, IP, DNS/HTTP và Overview | R24, FR-05 | T035 |
| So sánh, bảng và biểu đồ | R25, FR-06 | T036 |
| Báo cáo | R26, FR-07 | T037 |
| Kiến trúc, tích hợp và tái lập | R17–R18, R28–R32 | T028–T029, T038–T039 |

Các bổ sung `WEB-*` ở tài liệu 01 và `MOD-*` ở tài liệu 07 là quy tắc chi tiết hóa của MVP. Chúng chưa được đưa tự động vào [ma trận hiện tại](../../../OSINT-Wiki/01-yeu-cau/MA-TRAN.md), và không làm các task triển khai chuyển sang hoàn thành.

## 6. Đầu vào còn cần khi triển khai

Nhóm cần cung cấp root domain có quyền thực hiện, tham chiếu ROE, danh sách thao tác DNS/HTTP được phép và địa chỉ lab được phép nếu cần truy cập private network. Dùng domain tài liệu làm ví dụ không cấp quyền scan domain đó.

Cần đo trên máy lab đích để xác định mức sử dụng CPU/RAM và kiểm tra đường ra mạng. Bộ đặc tả không mặc định Worker đi qua Whonix chỉ vì tài liệu setup mô tả Whonix. Không đưa secret thật vào hồ sơ đặc tả hoặc API từ trình duyệt.

## 7. Nguồn

- [S06 — Hướng dẫn Dashboard](../../../OSINT-Wiki/90-nguon/trich-xuat/S06-dashboard.md), mục 2–13.
- [Kiến trúc nền tảng trong wiki](../../../OSINT-Wiki/02-kien-thuc/KIEN-TRUC-PLATFORM.md).
- [Đề cương, sản phẩm D07](../../../OSINT-Wiki/00-dieu-hanh/DE-CUONG-CHINH-THUC.md).
- [ROE hiện có](../../../deliverables/pham-vi-roe/roe-va-pham-vi.md).
