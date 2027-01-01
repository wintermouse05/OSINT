# Luồng xử lý và màn hình

[Mục lục đặc tả](README.md)

## 1. Điều hướng

```mermaid
graph LR
    P[Danh sách Project] --> C[Chi tiết Case và Scope]
    C --> N[Tạo Scan]
    C --> H[Lịch sử Scan]
    N --> S[Theo dõi Scan]
    H --> S
    S --> A[Assets và Provenance]
    S --> M[So sánh Công cụ]
    S --> R[Xem trước và Xuất Báo cáo]
```

Các trang Assets, Comparison và Report đều gắn với một `scan_id`; không có màn hình ghép kết quả mới nhất của nhiều scan thành một bộ số liệu mà không nêu nguồn.

## 2. Màn hình

| Trang | Dữ liệu và thao tác | Trường hợp phải thể hiện |
| --- | --- | --- |
| Projects | Tên, domain, loại case, ngày tạo; tạo và archive | Chưa có case, đang tải, API lỗi, project archived |
| Case | Scope hiện tại, tham chiếu ROE, lịch sử phiên bản, các scan | Scope đã thay đổi so với scan lịch sử; quyền DNS/HTTP chưa được xác nhận |
| Tạo Scan | Collection Adapter, readiness, quyền enrichment và cấu hình giới hạn chỉ đọc | Tool thiếu dependency, Scope không hợp lệ, hàng đợi đầy, thao tác không được phép |
| Theo dõi Scan | Trạng thái, giai đoạn, tool run, thời lượng, lỗi đã làm sạch, nút hủy | Queued, partial, cancelled, Worker gián đoạn, mất kết nối API |
| Assets | Hostname, IP, DNS outcome, HTTP response, nguồn; bộ lọc và phân trang | Chưa có asset, collection trả rỗng, dữ liệu một phần, chưa kiểm tra, bị chặn |
| Asset Detail | DNS record, từng HTTP observation, thời điểm, Provenance | Nhiều IP, CNAME ngoài Scope, redirect chưa theo, record từ nguồn lịch sử |
| Comparison | Bảng metric, contribution, pairwise overlap, thời lượng | Một collector, tool lỗi, dữ liệu bị cắt, tập rỗng, scan chưa terminal |
| Report | Snapshot, hạn chế, evidence index, HTML/JSON download | Scan đang chạy, export lỗi, source artifact thiếu hoặc hash không khớp |
| Vận hành | API/DB/Worker/storage, queue và scan đang chạy | DB lỗi khác queue rỗng; heartbeat stale không chứng minh Worker đã chết |

Giao diện sử dụng trạng thái text cùng màu sắc. Bảng có thể thao tác bằng bàn phím; lỗi trường nhập liên kết với trường tương ứng. Không chỉ dùng thông báo toast cho lỗi làm người dùng không thể tiếp tục.

## 3. Tạo và theo dõi scan

```mermaid
sequenceDiagram
    actor User as Người vận hành
    participant UI as React
    participant API as HTTP API
    participant DB as PostgreSQL
    participant W as Worker
    participant Raw as Raw Store
    User->>UI: Chọn case, công cụ và enrichment
    UI->>API: POST scan và Idempotency-Key
    API->>API: Validate cấu trúc, chuẩn hóa và tính payload hash
    API->>DB: Tra key/hash trong transaction admission
    alt Key đã tồn tại
        API-->>UI: 200 cùng scan cũ hoặc 409 nếu khác payload
    else Key chưa tồn tại
        API->>API: Kiểm tra Scope, ROE, Worker, registry và giới hạn
        API->>DB: Lưu scan queued, Scope và plan snapshot rồi commit
        API-->>UI: 202, scan_id, status queued
    end
    W->>DB: Theo chu kỳ, nhận quyền chạy scan queued nếu có
    W->>W: Thực thi step theo contract và dependencies đã khóa
    W->>Raw: Ghi stdout/stderr và response gốc
    W->>DB: Lưu raw metadata, normalized assets và nguồn
    W->>DB: Cập nhật tiến độ và trạng thái kết thúc
    loop Khi trang còn mở và scan chưa terminal
        UI->>API: GET scan
        API-->>UI: Trạng thái, giai đoạn, run và summary
    end
    User->>UI: Xem kết quả hoặc tạo báo cáo
```

Frontend không giữ request HTTP mở để chờ công cụ kết thúc. Mất kết nối trình duyệt không làm dừng Worker; mở lại URL scan đọc được trạng thái trong DB.

Replay không tạo job mới và không phụ thuộc readiness hiện tại của Worker/registry. DB vẫn phải truy cập được để tra key. Chi tiết thứ tự admission và payload PATCH project nằm trong API Contract và DD-03/04.

## 4. Trạng thái scan

```mermaid
flowchart TD
    Q[queued] --> R[running]
    Q --> C[cancelled]
    R --> X[cancelling]
    X --> C
    R --> S[completed]
    R --> P[partial]
    R --> F[failed]
```

`completed`, `partial`, `failed` và `cancelled` là terminal, không quay lại `running`. `cancelling` chỉ thể hiện yêu cầu dừng đang được Worker xử lý. Tool run dùng các trạng thái `queued`, `running`, `succeeded`, `failed`, `skipped`, `cancelled`.

| Điều kiện kết thúc | Scan status | Dữ liệu có thể dùng |
| --- | --- | --- |
| Các collection run được chọn thành công; các enrichment được bật kết thúc bình thường | `completed` | Tập kết quả của lần chạy; vẫn phải xem coverage và lỗi từng hostname |
| Có ít nhất một collection thành công, nhưng collection hoặc enrichment bắt buộc khác lỗi | `partial` | Tập của phần thành công; không suy thành phép đo hoàn chỉnh |
| Không có collection nào thành công, lỗi lưu raw/DB không thể tiếp tục hoặc vượt deadline toàn scan | `failed` | Giữ raw/kết quả trung gian nếu đã commit; nhãn không hoàn chỉnh |
| Nhận yêu cầu hủy trước hoặc trong thực thi | `cancelled` | Giữ bằng chứng đã thu và tool run đã xong; không tự đổi thành completed |

Lỗi mất khả năng ghi raw/DB và deadline toàn scan có ưu tiên `failed` dù trước đó đã có collector thành công. Yêu cầu hủy được ghi nhận trước khi finalize cho kết quả `cancelled`; nguyên nhân lỗi đã xảy ra vẫn được giữ trong metadata. Không đánh giá status chỉ bằng số process có exit code bằng 0.

NXDOMAIN, HTTP `404` và timeout của một hostname được ghi trong observation; không tự biến cả tool run thành lỗi. Run chỉ `failed` khi không hoàn thành nhiệm vụ theo hợp đồng Adapter, như process timeout, nguồn lỗi toàn bộ hoặc parser không đọc được output. Partial source bên trong Subfinder phải có cảnh báo coverage nếu công cụ cung cấp thông tin đó; `exit_code=0` không chứng minh mọi provider đều trả dữ liệu đầy đủ.

Enrichment không có hostname đủ điều kiện có thể `skipped` với reason `NO_ELIGIBLE_TARGETS`; không xem là lỗi scan. Enrichment không được người dùng chọn không tạo run. Yêu cầu bị Scope chặn trước tạo scan trả lỗi, không tạo một scan completed với mọi bước skipped.

## 5. Hủy, gián đoạn và chạy lại

API ghi `cancel_requested_at`. Worker kiểm tra yêu cầu, dừng process group của run hiện tại, thu hồi process con, ghi và đóng raw rồi finalize. Queued scan bị hủy không được Worker khởi chạy. Gọi hủy một scan đã terminal trả trạng thái hiện tại, không sửa dữ liệu.

Worker giữ heartbeat và định danh phiên Worker. Khi Worker khởi động lại, scan `running` hoặc `cancelling` thuộc phiên Worker đã mất được phục hồi có kiểm soát: run dở thành `failed` với mã `WORKER_INTERRUPTED`; scan có collection thành công thành `partial`, còn lại thành `failed`. Nếu đã có yêu cầu hủy thì finalize `cancelled`. Không tự chạy lại tác vụ mạng để tránh lặp thực nghiệm.

Chỉ có một Worker được cấp quyền chạy bằng khóa trong DB. Không giành lại scan chỉ vì heartbeat chậm khi Worker cũ vẫn còn quyền chạy. Kiểm thử phải bao gồm mất DB tạm thời, không chỉ kill tiến trình.

Nút Chạy lại mở form cấu hình mới, giữ liên kết scan trước và dùng Scope hiện tại. Người vận hành xác nhận công cụ/enrichment; API tạo scan ID mới. Không sửa version, raw hoặc kết quả scan cũ.

## 6. Phản hồi giao diện

- Hiển thị giai đoạn `collection`, `normalization`, `dns`, `http`, `finalization`; số run đã kết thúc trên tổng run dự kiến. Không tính phần trăm chính xác theo thời gian khi chưa biết tổng công việc.
- Khi chưa terminal, metric mang nhãn tạm thời. Finalization chốt `result_version=1` và khóa dữ liệu scan phục vụ báo cáo.
- Khi tool timeout hoặc thiếu nguồn, giữ lỗi bên cạnh tool; không chỉ báo một thông báo scan thất bại chung.
- Khi người dùng lọc asset, số dòng sau lọc và tổng asset scan là hai giá trị khác nhau.
- Bảng lịch sử thể hiện Scope version, tool set, trạng thái và link báo cáo; chọn một scan không tự tạo phép so sánh Diff với scan khác.

## 7. Step, coverage và chẩn đoán

Pipeline đọc `ScanView.steps[]`, gồm Plugin và Core merge. Status của mỗi step là queued/running/succeeded/failed/cancelled/skipped; reason và thời điểm do backend cung cấp. Scan terminal chỉ có nghĩa lần thực thi đã kết thúc. Ví dụ hai collector failed thì merge skipped NO_SUCCESSFUL_COLLECTOR; hủy trước merge thì merge cancelled, không hiển thị dấu thành công. Unknown/missing step state hiển thị Không xác định và cần refresh, không tự điền succeeded.

Summary DNS/HTTP đọc coverage có trạng thái, không dùng phép kiểm tra truthy trên số. HTTP checked=5 và positive=0 hiển thị 0 response trên 5 hostname đã kiểm tra; not_requested hiển thị Chưa yêu cầu. Blocked trước thao tác mạng đếm riêng, không tính checked. Không có eligible target là skipped NO_ELIGIBLE_TARGETS. Running hoặc partial giữ số đã đo cùng nhãn coverage; số liệu chưa có dùng null.

Scan Overview có EventTimeline và EvidencePanel. Timeline giữ thứ tự sequence của server, có lọc level/code, tải thêm theo cursor; không tự tải raw hay stderr. EvidencePanel hiển thị kết quả ở lần kiểm tra gần nhất và thời điểm, không coi cache verified cũ là bảo đảm file hiện còn nguyên.

Report có `report_kind=results/diagnostic`. Scan terminal không có asset nhưng có run/event/evidence cuối vẫn tạo được diagnostic report. Trường hợp không có artifact được ghi rõ, không tạo artifact giả để đủ điều kiện xuất. Scan active luôn bị chặn tạo report.

## 8. Vận hành cục bộ

Trang `/operations` có HealthPanel và QueuePanel. Queue hiển thị created_at, trạng thái, project, Scope version và link tới scan; pending tối đa 10 ngoài một scan đang chạy. Hủy scan vẫn dùng thao tác cancel hiện có, không có nút cưỡng ép giành quyền Worker hoặc tự retry mạng.

HealthPanel hiển thị API, DB, Worker heartbeat/registry và dung lượng Raw Store. Dữ liệu unavailable hoặc quá cũ mang nhãn riêng; không hiển thị các hàng queue rỗng khi request DB thất bại. Health/queue là trạng thái hiện tại, còn scan/report lịch sử đọc dữ liệu đã lưu. Thu hồi Scope và hủy scan vẫn dùng API cũ, không suy quyền điều khiển từ một chỉ báo health.
