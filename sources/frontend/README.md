# OSINT Lab — Dashboard

Giao diện React/TypeScript cho một người vận hành trên máy lab. Các trang dùng React Router; TanStack Query quản lý dữ liệu, polling và invalidation. Source tuân theo [DD-05](../../platform/docs/dac-ta-dashboard/detail-design/05-frontend.md).

## 1. Chạy cục bộ

Từ thư mục `sources/`, sau khi cài dependency theo [README workspace](../README.md):

```bash
npm exec --yes --package=pnpm@10.34.9 -- pnpm dev
```

`npm exec` chạy pnpm đã khóa version, không yêu cầu cài toàn cục. `dev` khởi động Vite chỉ trên loopback `http://127.0.0.1:8080`; không tự chọn port khác nếu 8080 đã dùng. Mở URL bằng trình duyệt và dừng server bằng Ctrl+C trong terminal.

## 2. Các trang

| Route | Chức năng |
| --- | --- |
| `/projects` | Tổng quan, tìm project, tạo project và xem project đã archive |
| `/projects/:projectId` | Scope hiện tại, ROE, sửa Scope, archive và lịch sử scan |
| `/projects/:projectId/scans/new` | Chọn collector sẵn sàng, đọc Scope và xác nhận thực hiện |
| `/scans` | Lịch sử theo trạng thái trên workspace |
| `/scans/:scanId` | Status, phase, tool runs, lỗi, coverage, Scope snapshot và cancel |
| `/scans/:scanId/assets` | Lọc hostname/source/IP/DNS/HTTP, sort và phân trang qua URL |
| `/scans/:scanId/assets/:assetId` | DNS/HTTP observation và từng EvidenceRef |
| `/scans/:scanId/comparison` | Distinct/contribution, overlap và metric N/A khi thiếu nguồn |
| `/scans/:scanId/reports` | Tạo snapshot, chọn báo cáo lịch sử, xem trước, tải HTML/JSON |
| `/tools` | Capability và lý do tool chưa sẵn sàng |

Scan nonterminal được poll hai giây khi trang visible. Assets, asset detail và comparison đang xem được poll dù result_version còn null. Khi terminal, các request provisional được hủy và cache kết quả được invalidate; query key cuối chứa result version. Mutation tạo scan và report giữ cùng key/payload khi retry lỗi chưa biết kết quả; gửi cấu hình khác tạo key mới.

## 3. Dữ liệu demo

Adapter `DemoDashboardGateway` lưu project, scan và report trong localStorage của Origin hiện tại. Không có dữ liệu gửi tới domain mục tiêu. Đổi trình duyệt, đổi Origin hoặc xóa dữ liệu site sẽ có kho demo khác; các bản này không phải kho bằng chứng dùng để nộp đồ án.

Fixtures tại src/data/core-fixtures.json được xuất bởi worker/src/export-ui-fixture.ts từ collection executor và compareCollectors của Core. Hai collector ban đầu có ba hostname distinct mỗi nguồn, union bốn và overlap 50%. Các variant Scope cũng được tính sẵn bằng Core; trang chart nhận metric DTO, không tự triển khai công thức contribution/overlap.

Khi tạo scan demo, adapter ánh xạ hostname mẫu sang root domain đã nhập, chọn variant tương ứng Scope, cấp ID demo mới và mô phỏng tiến độ khoảng 12 giây. Đây là mô phỏng giao diện, không chạy lại Worker, không chứng minh tool đã thu được hostname trên domain đó. Hash plan trong màn hình demo được ghi rõ là hash plan fixture. Lịch sử có mẫu completed, partial và failed để đối chiếu cách hiển thị nguồn lỗi.

Mock Alpha và Mock Beta có thể chọn. Tool thật và enrichment chưa tích hợp giữ unavailable; quyền DNS/HTTP trong Scope không tự làm capability sẵn sàng. Địa chỉ IP, HTTP status và runtime chưa đo không được điền bằng giá trị giả. Demo không nhận cấu hình private CIDR mới hoặc chạy nhiều scan đồng thời.

WP-00 bổ sung steps, coverage và report_capability ở ViewModel demo. Merge có trạng thái độc lập: hai collector lỗi cho skipped; hủy trước merge cho cancelled; bước đã succeeded không bị đổi theo scan. Progress đếm mọi step terminal, gồm Core. Dữ liệu localStorage cũ thiếu trạng thái Core được hiển thị Chưa xác định, không bị xóa hoặc tự nâng thành succeeded.

Coverage tách eligible/checked/blocked/positive và trạng thái. Positive=0 là phép đo không có kết quả dương; null là chưa có phép đo. Bản demo bình thường vẫn not_requested cho DNS/HTTP; các ca measured/blocked/partial chỉ được tạo trong fixture kiểm thử, không chứng minh enrichment thật đã hoạt động. Thiếu coverage ở dữ liệu cũ hiện Chưa xác định thay vì suy từ các counter bằng 0.

Snapshot báo cáo giữ model riêng sau khi tạo. React render preview từ DTO, không nhúng raw HTML. HTML tải xuống escape các chuỗi bên ngoài, không có JavaScript hay tài nguyên từ xa; JSON không chứa raw body. Hash demo tính trên byte JSON của model, không thay kiểm chứng raw/DB hoặc Chain of Custody.

Report_capability cho phép terminal scan có run metadata xuất diagnostic khi không có asset. Preview và HTML/JSON giữ report_kind, trạng thái/reason từng step, coverage và timeline; queued cancel ghi rõ chưa thực thi công cụ. Active chưa được xuất. Đây vẫn là báo cáo demo trên trình duyệt; persistent event, raw thật, verification và Report Builder phía server còn chờ WP-02–07.

## 4. Ranh giới API

Các component gọi interface DashboardGateway, không import Core, Plugin, Repository hoặc Node runtime. Adapter HttpDashboardGateway đã có đường gọi `/api/v1` theo API Contract. Cấu hình build `VITE_DATA_SOURCE=api` chọn adapter HTTP tường minh; lỗi API không làm ứng dụng tự đổi sang demo. Cấu hình mặc định là demo.

API thật chưa được triển khai và chưa kiểm chứng tích hợp DTO HTTP với backend. Khi nối API, bundle cần được phục vụ cùng Origin với `/api/v1`, hoàn thiện mapping/validation DTO và kiểm chứng idempotency, Scope, readiness, polling/cancel, evidence và report download với server. Vite hiện không cấu hình proxy API.

Demo version check và Web Locks chỉ phục vụ tương tác trình duyệt. Queue PostgreSQL, transaction, worker heartbeat, process supervision, network guard, raw persistence và report evidence verification vẫn thuộc mốc API/Worker.

WP-01 nối public export @osint/contracts/http vào Gateway, không import root Contracts dùng Node fs. DTO vận hành v1.1 được validate trước render; error envelope và health 503 giữ đúng nghĩa. ToolPicker chỉ chọn tool ready/projection supported/parameter_form supported; widget tham số còn thuộc WP-05. Demo mới có enqueue/finalize event tối thiểu, runtime null/NOT_MEASURED, health unavailable/DEMO_MODE và evidence rỗng. Demo cũ không bị reset hoặc tự nâng thành lịch sử sự kiện thật. [HTTP Contracts](../contracts/http-schemas/README.md) mô tả schema/type và giới hạn.

## 5. Kiểm chứng

Đã build production bằng Vite và kiểm tra trên Chrome ngày 06/12/2026. Bảy test E2E kiểm tra:

- Workspace desktop và JavaScript runtime.
- Lọc/phân trang asset, xem ba Provenance của hostname trùng và reload deep link.
- Tạo project, tạo scan, cập nhật dữ liệu khi active, comparison và tải HTML/JSON cùng snapshot hash.
- Hủy scan giữa chừng, giữ collector đã thành công và assets đã có.
- Hai tab sửa Scope dùng version cũ: báo conflict, giữ draft và không tự đổi version rồi ghi đè.
- Archive và danh sách project đã lưu trữ.
- Viewport mobile 390 px, không tràn trang, mở menu và chuyển route.

```bash
npm exec --yes --package=pnpm@10.34.9 -- pnpm test:ui
```

Lệnh chạy từ `sources/`; Playwright tự mở và đóng server kiểm thử, cần Chrome đã cài và port 8080 trống. Biến OSINT_E2E_PORT cho phép dùng cổng kiểm thử riêng từ 1024 đến 65535 mà không dừng dashboard đang mở. Artifact test-results và playwright-report không đưa lên Git. Kiểm thử này không thay nghiệm thu API/PostgreSQL hoặc thực nghiệm CS2.

Ngày 12/12/2026, WP-00 có 15/15 E2E Chrome đạt, gồm bảy ca trên và tám ca mới: merge skipped khi mọi collector lỗi; giữ step thành công khi bước sau lỗi; dữ liệu cũ thiếu Core status; bốn trạng thái coverage; hủy queued và diagnostic không asset. Test diagnostic kiểm cả preview, JSON/HTML cùng hash và reload; viewport 390 px kiểm không tràn trang Pipeline. TypeScript/Vite build, dependency/schema checks và bộ Core cũng đạt. [Bằng chứng WP00](../../data/platform/verification/WP00/README.md) giữ phạm vi, kết quả và ảnh mobile; phần API/Worker chưa được ghi đạt.

WP-01 nâng bộ kiểm chứng lên 23/23 E2E Chrome và 125/125 test Node. Tám ca mới intercept API để kiểm round-trip 0/cursor, health 503, queue lỗi, DTO invalid, evidence query, report wrapper, API unavailable không fallback demo và POST/replay giữ key/payload. [Bằng chứng WP01](../../data/platform/verification/WP01/README.md) không thay việc chạy backend/PostgreSQL thật.
