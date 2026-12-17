# Kiến trúc Lựa chọn và Tích hợp Công cụ Nền tảng

Tài liệu xác định danh sách `10` công cụ thuộc Tầng `3` được tích hợp trực tiếp vào hệ thống tự động hóa `platform/` (hạng mục `D07`), dựa trên kết quả thẩm định tại `danh-gia-15-cong-cu.md`.

## 1. Danh sách 10 Công cụ Tích hợp Chính thức

Mỗi công cụ được bọc trong một lớp `Adapter` kế thừa `BasePlugin`, thực thi có giới hạn thời gian, lưu dữ liệu thô kèm `hash SHA-256` trước khi chuẩn hóa về mô hình thực thể thống nhất như trình bày tại Bảng 1.

**Bảng 1:** Danh sách `10` công cụ tích hợp chính thức vào `platform/` và thông số vận hành.

| Thứ tự | Công cụ | Vai trò trong `platform/` | Định dạng đầu vào | Định dạng thô thu về | Giới hạn thời gian |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `Subfinder` | Thu thập `subdomain` thụ động chính | `domain` | JSONL | `90s` |
| `02` | `Amass` | Bổ trợ `subdomain` sâu chế độ `-passive` | `domain` | TXT / JSON | `180s` |
| `03` | `theHarvester` | Thu thập `email`, host và `subdomain` | `domain` | JSON | `120s` |
| `04` | `httpx-toolkit` | Kiểm chứng `DNS/HTTP live` và `HTTP header` | Danh sách host | JSONL | `60s` |
| `05` | `Shodan` | Truy vấn `port`, `banner` và ASN | `ip`, `domain` | JSON | `30s` |
| `06` | `Censys` | Đối chiếu chứng chỉ `SSL/TLS` và dịch vụ | `ip`, `domain` | JSON | `30s` |
| `07` | `Maigret` | Tìm kiếm hồ sơ theo `username` | `username` | JSON | `120s` |
| `08` | `Holehe` | Kiểm tra dịch vụ liên kết theo `email` | `email` | JSON | `60s` |
| `09` | `Gitleaks` | Quét bí mật trong lịch sử kho mã nguồn Git | Đường dẫn cục bộ, URL repo | JSON | `60s` |
| `10` | `ExifTool` | Trích xuất `metadata` ảnh và tài liệu | Đường dẫn tệp | JSON | `30s` |

## 2. Luồng Thực thi và Chuẩn hóa Dữ liệu trong Nền tảng

```mermaid
flowchart TD
    IN["Yêu cầu quét (Target + Scope)"] --> VAL["Kiểm tra ROE và định dạng đầu vào"]
    VAL --> ADP["Gọi Adapter (Subprocess CLI và REST API)"]
    ADP --> RAW["Lưu Raw Output + tính hash SHA-256"]
    RAW --> NORM["Chuẩn hóa về thực thể Asset / Finding"]
    NORM --> DEDUP["Gộp trùng lặp giữ nguyên Provenance"]
    DEDUP --> ADM["Chấm điểm tin cậy theo thang Admiralty"]
    ADM --> DB["Lưu PostgreSQL và hiển thị Dashboard"]
```

**Hình 1:** Luồng điều phối từ nạp mục tiêu đến chuẩn hóa dữ liệu và chấm điểm tin cậy theo thang Admiralty.

Cấu trúc bản ghi chuẩn hóa sau khi đi qua lớp `Adapter` bảo đảm mọi công cụ dù khác nhau về định dạng xuất vẫn quy về cùng một lược đồ:

- `asset_type`: Phân loại thực thể (`subdomain`, `ip`, `port`, `email`, `username`, `secret`, `metadata`).
- `value`: Giá trị đã chuẩn hóa chữ thường và loại bỏ khoảng trắng thừa.
- `source_tool`: Tên công cụ phát hiện (`subfinder`, `amass`, `shodan`, ...).
- `raw_artifact_hash`: Mã băm `SHA-256` trỏ về tệp thô nguyên bản phục vụ kiểm chứng chuỗi lưu giữ bằng chứng.
- `admiralty_score`: Điểm tin cậy nguồn và độ xác thực thông tin (`A1` đến `F6`).

## 3. Cơ chế Dự phòng và Xử lý Ngoại lệ

Để hệ thống vận hành ổn định khi triển khai thực tế, mỗi nhóm công cụ áp dụng chiến lược dự phòng theo Bảng 2 nhằm không dừng toàn bộ chiến dịch khi một công cụ đơn lẻ gặp lỗi.

**Bảng 2:** Chiến lược dự phòng và xử lý ngoại lệ cho các công cụ tích hợp.

| Tình huống lỗi | Công cụ bị ảnh hưởng | Cơ chế xử lý của nền tảng |
| :--- | :--- | :--- |
| Hết hạn mức API khi thiếu khóa hợp lệ | `Shodan`, `Censys` | Tự động đánh dấu trạng thái `skipped_quota`, chuyển sang dùng dữ liệu từ `httpx-toolkit` và `crt.sh` |
| Mã thoát `1` khi phát hiện dữ liệu | `Gitleaks` | Quy ước mã `0` (sạch) và mã `1` (có phát hiện) đều hợp lệ; chỉ báo lỗi khi mã thoát lớn hơn `1` |
| Vượt quá `timeout` khi quét tên miền lớn | `Amass`, `Maigret` | Ngắt tiến trình con, lưu phần kết quả đã ghi ra tệp tạm và giữ nguyên kết quả từ `Subfinder` |
| Bị giới hạn tần suất (`HTTP 429`) | `theHarvester`, `Holehe` | Ghi log cảnh báo vào `tool_runs`, áp dụng cơ chế chờ lũy tiến và bỏ qua nguồn bị chặn |

## 4. Lý do Không Tích hợp 5 Công cụ Còn lại ở Tầng 3

- `Recon-ng`: Vỏ tương tác quản lý theo workspace SQLite trùng lặp với bộ điều phối `BasePlugin`, trong khi mô-đun thu thập tên miền kém ổn định hơn `Subfinder` và `theHarvester`.
- `Sherlock`: Phát sinh `FP` cao hơn nhiều so với `Maigret` trên các trang trả về mã `HTTP 200` giả, làm giảm độ tin cậy tự động hóa.
- `TruffleHog`: Phù hợp chạy kiểm chứng thủ công; khi bật cờ xác thực trực tuyến có nguy cơ gửi yêu cầu tới dịch vụ bên thứ ba ngoài phạm vi.
- `Metagoofil`: Phụ thuộc vào kết quả tìm kiếm Google nên không ổn định khi chạy qua kết nối Tor của phòng lab.
- `SpiderFoot`: Phù hợp để nhà phân tích chạy khảo sát độc lập bằng giao diện Web, nhưng cấu trúc đầu ra dạng sự kiện lồng nhau không tối ưu bằng việc gọi từng công cụ chuyên biệt qua `BasePlugin`.
