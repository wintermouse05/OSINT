# Biểu mẫu Báo cáo Điều tra và Đánh giá OSINT

## 1. Thông tin Hồ sơ

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã báo cáo | `[OSINT-RPT-YYYY-XXX]` |
| Đơn vị mục tiêu | `[Tên tổ chức / dự án]` |
| Phiên bản | `[v1.0]` |
| Người lập | `[Họ tên]` |
| Người rà soát | `[Họ tên]` |
| Mốc chốt dữ liệu (`UTC`) | `[YYYY-MM-DDTHH:MM:SSZ]` |
| Phân loại chia sẻ (`TLP`) | `[TLP:CLEAR / TLP:GREEN / TLP:AMBER / TLP:RED]` |
| Tham chiếu `ROE` | `[Mã hoặc đường dẫn tài liệu ROE]` |

## 2. Tóm tắt Điều hành

- **Bối cảnh và mục tiêu:** `[Tóm tắt mục tiêu và phạm vi kiểm tra]`
- **Kết quả chính:** `[Tổng số tài sản, số phát hiện xác thực, tỷ lệ cảnh báo giả]`
- **Tác động trọng yếu:** `[Ảnh hưởng chính đến hệ thống, dữ liệu và thương hiệu]`
- **Hành động ưu tiên:** `[Ba biện pháp cần xử lý trước tiên]`

| Mức độ rủi ro tổng thể | Phát hiện mức Cao | Phát hiện mức Trung bình | Phát hiện mức Thấp |
| :--- | :--- | :--- | :--- |
| `[Cao / Trung bình / Thấp]` | `[Số lượng]` | `[Số lượng]` | `[Số lượng]` |

## 3. Phạm vi, Phương pháp và Công cụ Thu thập

### 3.1. Câu hỏi điều tra và phạm vi

| Hạng mục | Nội dung |
| :--- | :--- |
| Câu hỏi điều tra | `[RQ1, RQ2...]` |
| Tài sản trong phạm vi | `[Tên miền, dải IP, thương hiệu, kho mã nguồn]` |
| Hành vi ngoài phạm vi | `[Giới hạn kỹ thuật và dữ liệu không thu thập]` |
| Môi trường thực thi | `[Hệ điều hành, VPN/Proxy, đồng bộ UTC]` |

### 3.2. Danh mục công cụ sử dụng

| Công cụ | Phiên bản | Mục đích | Giới hạn kỹ thuật | Tệp đầu ra |
| :--- | :--- | :--- | :--- | :--- |
| `[Công cụ 1]` | `[vX.Y]` | `[Thu thập / Xác minh / Pivot]` | `[Giới hạn API / chu kỳ]` | `[raw/...]` |
| `[Công cụ 2]` | `[vX.Y]` | `[Thu thập / Xác minh / Pivot]` | `[Giới hạn API / chu kỳ]` | `[raw/...]` |

## 4. Chi tiết Phát hiện, Sơ đồ Liên kết và Tác động

### 4.1. Sơ đồ liên kết thực thể

```mermaid
flowchart TD
    Root["[Thực thể gốc]"] -->|"([Công cụ / Mã bằng chứng])"| NodeA["[Thực thể đã xác minh]"]
    Root -.->|"([Công cụ / Giả thuyết])"| NodeB["[Thực thể cần kiểm chứng]"]
```

### 4.2. Bảng phát hiện chi tiết

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | `[Mô tả quan sát]` | `[Tên tệp và ảnh]` | `[Cao]` | `[A1]` | `[Giới hạn nguồn]` |
| `F-02` | `[Mô tả quan sát]` | `[Tên tệp và ảnh]` | `[Trung bình]` | `[B2]` | `[Giới hạn nguồn]` |

### 4.3. Đánh giá tác động nghiệp vụ

| Khía cạnh | Đánh giá tác động |
| :--- | :--- |
| Tính bí mật | `[Tác động ước tính]` |
| Tính toàn vẹn và sẵn sàng | `[Tác động ước tính]` |
| Tài chính | `[Tác động ước tính]` |
| Uy tín thương hiệu | `[Tác động ước tính]` |

## 5. Chỉ số Định lượng và Hạn chế

### 5.1. Bảng chỉ số đo lường

| Chỉ số | Tử số / Mẫu số | Kết quả |
| :--- | :--- | :--- |
| Độ phủ thu thập | `[Số phát hiện / Tập chuẩn]` | `[XX%]` |
| Tỷ lệ cảnh báo giả | `[Số cảnh báo sai / Tổng cảnh báo]` | `[XX%]` |
| Thời gian phát hiện | `[t1 - t0_nguồn]` | `[XX phút]` |

### 5.2. Hạn chế và kết quả âm

- `[Ghi nhận lỗi API, độ trễ crawler hoặc truy vấn không có kết quả]`

## 6. Khuyến nghị Khắc phục và Kết luận

| Mã phát hiện | Hành động khắc phục | Bộ phận phụ trách | Mức ưu tiên | Thời hạn `SLA` |
| :--- | :--- | :--- | :--- | :--- |
| `F-01` | `[Biện pháp xử lý cụ thể]` | `[Đơn vị phụ trách]` | `[Khẩn cấp]` | `[<= 1 giờ]` |
| `F-02` | `[Biện pháp xử lý cụ thể]` | `[Đơn vị phụ trách]` | `[Cao]` | `[<= 24 giờ]` |

**Kết luận:** `[Tóm tắt kết luận dựa trên bằng chứng xác minh và lịch rà soát tiếp theo]`

## 7. Phụ lục Bằng chứng

### 7.1. Danh mục bằng chứng

| Mã bằng chứng | Đường dẫn tệp | Thời điểm (`UTC`) | `Hash SHA-256` | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `[raw/...]` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[64 ký tự hex]` | `[Mô tả ngắn]` |
| `EV-02` | `[screenshots/...]` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[64 ký tự hex]` | `[Mô tả ngắn]` |

### 7.2. Bảng kiểm trước phát hành

| STT | Hạng mục kiểm tra | Trạng thái |
| :--- | :--- | :--- |
| `01` | Đã che thông tin cá nhân, khóa bí mật và thông tin thanh toán trên ảnh và bảng | `[ ]` |
| `02` | Toàn bộ dấu thời gian thống nhất theo múi giờ `UTC` | `[ ]` |
| `03` | Mỗi phát hiện đều gắn mã bằng chứng, `Admiralty Code` và giới hạn suy luận | `[ ]` |
| `04` | Danh sách `hash SHA-256` khớp với gói lưu trữ `evidence.sha256` | `[ ]` |
