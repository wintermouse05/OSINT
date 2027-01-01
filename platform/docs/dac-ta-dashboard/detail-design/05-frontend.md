# DD-05 — Frontend

[Mục lục Detail Design](README.md) · [Màn hình tổng thể](../02-luong-va-man-hinh.md)

## 1. Thành phần và state

Frontend dùng React/TypeScript, build SPA bằng Vite để API phục vụ các static assets. React Router quản lý URL; TanStack Query quản lý dữ liệu server, polling và invalidation. State form/dialog dùng state cục bộ; không tạo bản sao toàn bộ scan/assets trong một global store khác. [Vite Guide](https://vite.dev/guide/) mô tả công cụ build được chọn.

Tài liệu tham khảo: [React Router](https://reactrouter.com/start/declarative/installation), [TanStack Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation). Hủy query bằng AbortSignal chỉ dừng request của browser, không hủy scan ở Worker; nút Hủy scan phải gọi endpoint cancel.

## 2. Route và component

| Route | Page component | Thành phần con |
| --- | --- | --- |
| `/projects` | ProjectListPage | ProjectTable, CreateProjectDialog |
| `/projects/:projectId` | ProjectDetailPage | ScopePanel, ScanHistoryTable, ArchiveDialog |
| `/operations` | OperationsPage | HealthPanel, QueuePanel, QueueFilters |
| `/projects/:projectId/scans/new` | CreateScanPage | ToolPicker, PluginParameterForm, EnrichmentOptions, ScanConfirmation |
| `/scans/:scanId` | ScanOverviewPage | StatusBanner, PhaseProgress, StepTable, ToolRunTable, SummaryCards, EventTimeline, EvidencePanel |
| `/scans/:scanId/assets` | ScanAssetsPage | AssetFilters, AssetTable, Pagination |
| `/scans/:scanId/assets/:assetId` | AssetDetailPage | DNSPanel, HTTPPanel, ProvenancePanel |
| `/scans/:scanId/comparison` | ComparisonPage | MetricTable, RuntimeChart, OverlapMatrix |
| `/scans/:scanId/reports` | ReportsPage | ReportList, ReportPreview, ExportAction |

ScanLayout giữ context scan ID và navigation; không tự fetch lại toàn bộ asset khi đổi tab. Chart nhận DTO từ ComparisonView, không tự tính công thức khác backend. Registry-driven ToolPicker không có nhánh render riêng theo tên Subfinder hoặc Gitleaks.

## 3. Query key và cache

| Dữ liệu | Query key | Chính sách |
| --- | --- | --- |
| Projects | `['projects', filters]` | Invalidate sau create/update/archive |
| Project | `['project', projectId]` | Invalidate sau PATCH thành công; refetch khi version conflict |
| Tools | `['tools', registryRevision]` | Refetch trước xác nhận tạo scan nếu cache quá 30 giây |
| Scan | `['scan', scanId]` | Poll 2 giây khi nonterminal và tab visible |
| Assets | `['assets', scanId, resultVersion, filters, page]` | Poll 2 giây khi nonterminal và trang đang xem; chỉ lấy trang/filter hiện tại |
| Asset detail | `['asset', scanId, assetId, resultVersion]` | Poll 2 giây khi nonterminal và trang đang xem; không chia sẻ key giữa scan |
| Comparison | `['comparison', scanId, resultVersion]` | Poll 2 giây khi nonterminal và trang đang xem; giữ nhãn provisional |
| Reports | `['reports', scanId]` | Invalidate sau export, không thay dữ liệu scan |
| Health | `['health']` | Poll 5 giây khi trang vận hành visible; đọc JSON chẩn đoán cả HTTP 503 |
| Queue | `['queue', filters, page]` | Poll 2 giây khi trang vận hành visible; lỗi DB không biến thành hàng đợi rỗng |
| Events | `['events', scanId, filters]` cùng cursor từng trang | Nối trang sau sequence, poll khi timeline visible và scan active; deduplicate bằng ID |
| Evidence | `['evidence', scanId, page]` | Đọc khi mở, focus hoặc refresh; invalidate sau export attempt, không khóa theo result_version |

Page/filter/sort nằm trong URL để refresh và gửi đường dẫn trong máy lab giữ đúng ngữ cảnh. Thay filter đặt page về 1. Text search debounce 300 ms; AbortSignal hủy request cũ. Response cũ không ghi đè bảng của query key mới.

`result_version` là null trong khi scan nonterminal, chỉ thành 1 khi finalize; đây không phải revision của từng batch dữ liệu. Vì vậy Assets, Asset detail và Comparison phải refetch theo chu kỳ trên dù query key không đổi. ScanLayout duy trì query Scan để các trang con biết trạng thái; chỉ query của trang đang xem được poll, không tải mọi trang asset hoặc dữ liệu của tab khác. Query cùng key dùng chung cache, không tạo timer riêng cho từng component. Khi đổi trang/filter, có thể giữ bảng cũ trong lúc tải nhưng phải có nhãn loading rõ.

Khi ScanView chuyển sang terminal, dừng timer và abort các request provisional đang bay; chờ xử lý hủy trước khi invalidate toàn bộ cache asset/detail/comparison của scan một lần. Các query đang hiển thị chuyển sang key chứa result version cuối và refetch ngay; query chưa mở chỉ được đánh dấu stale để refetch khi mở. Dữ liệu giữ lại trong lúc tải vẫn mang nhãn stale/provisional cho tới khi response cuối về, tránh coi response cũ là snapshot cuối.

Mất kết nối hiển thị dữ liệu gần nhất với nhãn stale, không đổi status Worker thành failed. Khi tab browser hiện lại hoặc quay lại route, refetch Scan trước để xác định terminal/result version rồi refetch dữ liệu trang đang xem. Không chạy interval polling khi tab browser bị ẩn hoặc route không được xem; khi offline, giữ trạng thái stale và tiếp tục refetch khi có kết nối.

## 4. Tạo case và scan

Project form có name, root domain, ROE reference, action permissions và xác nhận người vận hành. Client validation giúp nhập liệu; backend vẫn là nguồn quyết định Scope. Không hiện ô nhập provider key, executable path hoặc CLI flags.

ScopePanel giữ bản ProjectView mà người vận hành đã đọc cùng draft chỉnh sửa. PATCH gửi expected_scope_version từ bản đó; nếu sửa Scope thì gửi đủ object mới và confirmed_by, không chỉ field/array vừa đổi. Khi có scan queued/running/cancelling, UI chỉ cho thu hẹp Scope và ghi rõ độ trễ dừng theo DD-02; đổi metadata khác/archive phải đợi scan terminal. Backend vẫn kiểm tra toàn bộ quy tắc này. Khi nhận SCOPE_VERSION_CHANGED, giữ draft riêng, refetch ProjectView để hiển thị khác biệt và yêu cầu xác nhận lại trước khi gửi; không tự cập nhật expected version rồi ghi đè. Name/archive không làm tăng scope_version nên phải invalidate ProjectView sau mọi PATCH thành công.

ToolPicker lấy label, role, readiness, reason và parameter schema từ API. MVP chỉ render boolean/enum/number/string có giới hạn, không có secret. Schema widget không hỗ trợ hoặc contract chưa có projection khiến tool không chọn được, kèm lý do.

Các giá trị form được gửi trong `tool_parameters` theo tool ID; tham số không chỉnh sửa dùng default backend đã công bố an toàn. Bỏ chọn tool thì bỏ phần parameter của tool đó khỏi submission. Không đưa chuỗi CLI, config path hoặc provider key vào form. Payload và key của lần submit được giữ nguyên cùng nhau khi retry.

```mermaid
sequenceDiagram
    actor U as Người vận hành
    participant F as Form
    participant API as API
    U->>F: Xác nhận cấu hình scan
    F->>F: Tạo và giữ idempotency key cho lần submit
    F->>API: POST scan
    alt Nhận 202 hoặc replay 200
        API-->>F: scan_id
        F->>F: Điều hướng sang ScanOverview
    else Network timeout, chưa biết đã commit
        F->>F: Giữ payload và key, hiển thị trạng thái chưa xác định
        U->>F: Thử lại
        F->>API: POST cùng key và payload
    else Scope version hoặc schema lỗi
        API-->>F: Error có field/code
        F->>F: Giữ form; yêu cầu đọc lại Scope trước submit mới
    end
```

Tạo key một lần cho một submission snapshot, không tạo key mới mỗi lần retry mạng. Khi người dùng đổi payload sau lỗi, tạo submission/key mới. Nút disable chống double-click chỉ hỗ trợ UX, không thay idempotency backend.

## 5. Wireframe logic

Trang Scan Overview bố trí status/phase ở đầu, summary bên dưới, bảng tool run và cảnh báo ở phần tiếp theo. Thao tác cancel nằm cạnh status, không nằm giữa các hàng asset.

```text
Scan ID       Domain       Scope version       Trạng thái
Giai đoạn     Số step đã kết thúc / Tổng step
Assets quan sát | Union so sánh | DNS checked | HTTP responded
Cảnh báo nguồn thiếu hoặc dữ liệu incomplete
Tool       Status       Version       Duration       Error
Assets     Comparison   Reports
```

Assets quan sát và Union so sánh là hai ô riêng. Empty state phân biệt chưa chạy, đang chạy chưa có dữ liệu, hoàn tất rỗng và không thu được vì lỗi. Không dùng một thông báo Không có dữ liệu cho cả bốn trạng thái.

Asset Detail liệt kê nhiều DNS/HTTP observation, timestamp và connected IP. Provenance hiển thị tool/run/raw artifact ID và vị trí record; không có link `file://` hoặc nút tải raw tùy ý. Hostname/title/Location là text đã escape, không đưa vào `dangerouslySetInnerHTML`.

## 6. Hủy và export

CancelDialog ghi rõ dừng lần scan hiện tại và giữ kết quả đã thu. Sau POST, UI hiển thị cancelling theo server, không tự ghi cancelled ngay. Nếu scan vừa terminal, response 200 được dùng để đóng dialog và refresh.

ReportPreview render DTO allowlist trong React. Nút Export gửi POST với key, chờ report ID rồi tải file attachment. Đóng tab không được coi báo cáo đã thất bại hoặc scan đã dừng. Nếu request không rõ kết quả, retry cùng key; không tạo nhiều report ngẫu nhiên.

Export failed không làm trang scan đổi thành failed. Evidence missing/hash mismatch được hiển thị như lỗi tạo bản báo cáo mới, report cũ vẫn có trong danh sách với trạng thái kiểm tra rõ ràng.

Nút Export dựa trên ScanView.report_capability, không dựa riêng vào asset count. Preview ghi rõ results hay diagnostic; diagnostic có lỗi, step chưa chạy và coverage, không dựng hàng asset rỗng như kết quả thành công. Khi export kết thúc hoặc trả lỗi evidence, invalidate Reports/Evidence và fetch event mới, giữ nguyên model của report cũ. Không tự retry bằng key mới khi chưa rõ request trước đã commit.

## 7. Accessibility và kiểm thử

Mỗi field có label, lỗi liên kết field; focus chuyển tới lỗi đầu khi submit không hợp lệ. Status có text và màu; bảng có header, sort button và keyboard navigation. Dialog trả focus về nút mở sau khi đóng.

Kiểm thử component bằng fixture API success/empty/error/partial; E2E dùng server và Plugin giả lập. Kiểm tra deep link sau reload, filter URL, hai tab cùng scan, timeout POST/replay key và query bị hủy khi đổi route. Fixture active giữ `result_version=null` trong khi backend thêm asset/observation và cập nhật metric; từng trang Assets, Asset detail, Comparison phải hiện dữ liệu mới ở lần polling thành công kế tiếp mà không cần đổi route. Kiểm tra tab browser bị ẩn không poll, hiện lại refetch Scan trước; terminal làm dừng interval và đọc snapshot cuối. Cố tình trả response provisional muộn sau transition để xác nhận nó không ghi đè dữ liệu cuối. Không dùng số liệu mô phỏng như dấu hiệu thực nghiệm đã đạt.

## 8. Trạng thái, coverage và runtime

StepTable render ScanView.steps, gồm Plugin lẫn Core. Scan terminal không tự đổi mọi step thành succeeded. Cả hai collector failed khiến merge skipped; hủy trước merge khiến merge cancelled; merge đã xong vẫn succeeded nếu enrichment sau đó lỗi. Nếu adapter chưa cung cấp status thì hiện Chưa xác định và cảnh báo thiếu DTO, không giả thành công. PhaseProgress chỉ đếm terminal_steps/total_steps, không ước lượng thời gian còn lại.

CoverageCard hiển thị status và positive/checked/eligible của từng phép đo, kèm phần blocked khi có. HTTP checked=5, positive=0 hiển thị Đã kiểm tra 5, phản hồi 0; not_requested hiển thị Chưa yêu cầu; skipped hiển thị lý do. Positive null không thành 0. So sánh số bằng kiểm null tường minh, không dùng `value || '—'`; điều này áp dụng cả duration và counter. Blocked trước thao tác mạng không được mô tả là đã probe host.

RuntimeChart đọc ComparisonView.runtime, dùng duration_ms cho Elapsed run và execution_duration_ms cho Execution. Số đo 0 vẫn có nhãn 0; null hiện N/A và reason. Run failed/cancelled giữ elapsed có outcome, tách khỏi nhóm completed. Queue wait, elapsed scan và end-to-end có nhãn riêng, không đặt cạnh collection duration như cùng phép đo. Bảng và biểu đồ dùng chung DTO, không giữ placeholder khi đã có duration thật.

## 9. Form tham số Plugin

| Schema công khai được hỗ trợ | Widget | Validation |
| --- | --- | --- |
| boolean | Checkbox | Giá trị boolean, không chuỗi true/false |
| enum | Select | Chỉ nhận phần tử enum đúng kiểu |
| integer/number | Numeric input | Đúng kiểu, min/max hữu hạn trong profile |
| string | Text input | maxLength bắt buộc; pattern nếu được schema cho phép |

PluginParameterForm dùng parameter_schema/defaults đã công bố và parameter_form.status theo DD-01. Tool unsupported bị disable với reason; không thay bằng textarea JSON, CLI hay secret. Root additionalProperties=false; backend vẫn validate public key, resolve default và validate payload cuối. Dữ liệu form gắn với registry/schema version mà người vận hành đã đọc; registry thay đổi làm refetch/xác nhận lại cho submission mới, không sửa payload/key của retry cũ. Thêm collector cùng contract và schema hỗ trợ chỉ đổi registry/gói Plugin, không thêm component riêng theo tên tool.

## 10. Vận hành, timeline và evidence

OperationsPage lấy HealthView và QueueView riêng. Health có API/DB/Worker/storage, heartbeat age, registry match, free/minimum bytes và checked_at. Gateway phải parse body HTTP 503 để hiện reason; timeout/mất mạng hiển thị stale/không liên lạc được, không suy Worker đã chết. Queue có pagination/filter project trong URL; queued_count/active_count và items đọc cùng snapshot, không tự tính count từ một trang. Hủy dùng endpoint cancel hiện có; MVP không có nút ép claim/retry mạng.

EventTimeline giữ sequence dưới dạng chuỗi, dùng cursor server và deduplicate ID; không parse bigint thành number. Filter đổi tạo luồng cursor mới. Khi scan terminal, hoàn tất đọc các trang execution event đến final_event_sequence rồi dừng interval; verification event mới được đọc lại sau export/manual refresh/focus. Dòng event có UTC time, code, level, step/run và safe_message, không raw/stdout/stack. Empty/loading/error có trạng thái riêng.

EvidencePanel hiển thị ID, class/kind, size, expected hash, complete/truncated, verification_status và verification_checked_at. Ghi rõ đây là kết quả lần kiểm tra gần nhất; not_checked không thành verified. Không có input path, mở file trực tiếp hay raw download. Query evidence vẫn có thể stale sau terminal vì cache kiểm chứng là dữ liệu vận hành; không dùng result_version cuối để coi nó bất biến.

Các hành vi mới được kiểm chứng bằng AC-17–AC-24. Bảy E2E demo đạt ngày 06/12/2026 không chứng minh các bổ sung này đã triển khai hoặc API thật đã hoạt động.
