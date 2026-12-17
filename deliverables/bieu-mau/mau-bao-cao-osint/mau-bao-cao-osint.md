# Biểu mẫu báo cáo điều tra và đánh giá OSINT

## 1. Thông tin hồ sơ

Thông tin định danh hồ sơ và phạm vi phân loại được ghi nhận tại Bảng 1.

**Bảng 1:** Thông tin định danh và phân loại hồ sơ báo cáo OSINT.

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

## 2. Tóm tắt kết quả

Phần tóm tắt nêu kết quả tổng hợp và mức độ rủi ro chung tại Bảng 2.

- **Bối cảnh và mục tiêu:** `[Tóm tắt mục tiêu và phạm vi kiểm tra]`
- **Kết quả chính:** `[Tổng số tài sản, số phát hiện xác thực, tỷ lệ cảnh báo giả]`
- **Tác động trọng yếu:** `[Ảnh hưởng chính đến hệ thống, dữ liệu và thương hiệu]`
- **Hành động ưu tiên:** `[Ba biện pháp cần xử lý trước tiên]`

**Bảng 2:** Tổng hợp mức độ rủi ro và số lượng phát hiện theo cấp độ.

| Mức độ rủi ro tổng thể | Phát hiện mức cao | Phát hiện mức trung bình | Phát hiện mức thấp |
| :--- | :--- | :--- | :--- |
| `[cao / trung bình / thấp]` | `[Số lượng]` | `[Số lượng]` | `[Số lượng]` |

## 3. Phạm vi, phương pháp và công cụ thu thập

### 3.1. Câu hỏi điều tra và phạm vi

Phạm vi tài sản, câu hỏi điều tra và điều kiện môi trường được tổng hợp tại Bảng 3.

**Bảng 3:** Câu hỏi điều tra và giới hạn phạm vi thực hiện.

| Hạng mục | Nội dung |
| :--- | :--- |
| Câu hỏi điều tra | `[RQ1, RQ2...]` |
| Tài sản trong phạm vi | `[Tên miền, dải IP, thương hiệu, kho mã nguồn]` |
| Hành vi ngoài phạm vi | `[Giới hạn kỹ thuật và dữ liệu không thu thập]` |
| Môi trường thực thi | `[Hệ điều hành, VPN/Proxy, đồng bộ UTC]` |

### 3.2. Danh mục công cụ sử dụng

Các công cụ đã sử dụng, giới hạn kỹ thuật và tệp đầu ra tương ứng được liệt kê tại Bảng 4.

**Bảng 4:** Danh mục công cụ thu thập, xác minh và tệp đầu ra.

| Công cụ | Phiên bản | Mục đích | Giới hạn kỹ thuật | Tệp đầu ra |
| :--- | :--- | :--- | :--- | :--- |
| `[Công cụ 1]` | `[vX.Y]` | `[Thu thập / Xác minh / Pivot]` | `[Giới hạn API / chu kỳ]` | `[raw/...]` |
| `[Công cụ 2]` | `[vX.Y]` | `[Thu thập / Xác minh / Pivot]` | `[Giới hạn API / chu kỳ]` | `[raw/...]` |

## 4. Chi tiết phát hiện, sơ đồ liên kết và tác động

### 4.1. Sơ đồ liên kết thực thể

Mối quan hệ giữa thực thể gốc và các thực thể liên quan được minh họa trên Hình 1.

```mermaid
flowchart TD
    Root["[Thực thể gốc]"] -->|"([Công cụ / Mã bằng chứng])"| NodeA["[Thực thể đã xác minh]"]
    Root -.->|"([Công cụ / Giả thuyết])"| NodeB["[Thực thể cần kiểm chứng]"]
```

**Hình 1:** Sơ đồ liên kết thực thể và trạng thái kiểm chứng bằng chứng.

### 4.2. Bảng phát hiện chi tiết

Chi tiết từng phát hiện kèm mức độ rủi ro và `Admiralty Code` được trình bày tại Bảng 5.

**Bảng 5:** Chi tiết các phát hiện, bằng chứng đối chiếu và giới hạn suy luận.

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | `[Mô tả quan sát]` | `[Tên tệp và ảnh]` | `[cao]` | `[A1]` | `[Giới hạn nguồn]` |
| `F-02` | `[Mô tả quan sát]` | `[Tên tệp và ảnh]` | `[trung bình]` | `[B2]` | `[Giới hạn nguồn]` |

### 4.3. Đánh giá tác động nghiệp vụ

Tác động tiềm ẩn đối với tổ chức mục tiêu được phân tích tại Bảng 6.

**Bảng 6:** Đánh giá tác động nghiệp vụ theo bốn khía cạnh.

| Khía cạnh | Đánh giá tác động |
| :--- | :--- |
| Tính bí mật | `[Tác động ước tính]` |
| Tính toàn vẹn và sẵn sàng | `[Tác động ước tính]` |
| Tài chính | `[Tác động ước tính]` |
| Uy tín thương hiệu | `[Tác động ước tính]` |

## 5. Chỉ số định lượng và hạn chế

### 5.1. Bảng chỉ số đo lường

Các chỉ số định lượng thu thập và xác minh được ghi nhận tại Bảng 7.

**Bảng 7:** Chỉ số định lượng đánh giá hiệu quả điều tra.

| Chỉ số | Tử số / Mẫu số | Kết quả |
| :--- | :--- | :--- |
| Độ phủ thu thập | `[Số phát hiện / Tập chuẩn]` | `[XX%]` |
| Tỷ lệ cảnh báo giả | `[Số cảnh báo sai / Tổng cảnh báo]` | `[XX%]` |
| Thời gian phát hiện | `[t1 - t0_nguồn]` | `[XX phút]` |

### 5.2. Hạn chế và kết quả âm

- `[Ghi nhận lỗi API, độ trễ crawler hoặc truy vấn không có kết quả]`

## 6. Khuyến nghị khắc phục và kết luận

Các biện pháp xử lý, đơn vị phụ trách và thời hạn `SLA` được tổng hợp tại Bảng 8.

**Bảng 8:** Kế hoạch khuyến nghị khắc phục và thời hạn `SLA`.

| Mã phát hiện | Hành động khắc phục | Bộ phận phụ trách | Mức ưu tiên | Thời hạn `SLA` |
| :--- | :--- | :--- | :--- | :--- |
| `F-01` | `[Biện pháp xử lý cụ thể]` | `[Đơn vị phụ trách]` | `[khẩn cấp]` | `[<= 1 giờ]` |
| `F-02` | `[Biện pháp xử lý cụ thể]` | `[Đơn vị phụ trách]` | `[cao]` | `[<= 24 giờ]` |

**Kết luận:** `[Tóm tắt kết luận dựa trên bằng chứng xác minh và lịch rà soát tiếp theo]`

## 7. Phụ lục bằng chứng

### 7.1. Danh mục bằng chứng

Toàn bộ tệp bằng chứng thô và ảnh chụp đối chiếu được kê khai tại Bảng 9.

**Bảng 9:** Danh mục tệp bằng chứng và mã băm toàn vẹn `SHA-256`.

| Mã bằng chứng | Đường dẫn tệp | Thời điểm (`UTC`) | `Hash SHA-256` | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `[raw/...]` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[64 ký tự hex]` | `[Mô tả ngắn]` |
| `EV-02` | `[screenshots/...]` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[64 ký tự hex]` | `[Mô tả ngắn]` |

### 7.2. Bảng kiểm trước phát hành

Các điều kiện kiểm tra trước khi phát hành báo cáo được đối chiếu tại Bảng 10.

**Bảng 10:** Bảng kiểm hoàn thiện hồ sơ trước phát hành.

| STT | Hạng mục kiểm tra | Trạng thái |
| :--- | :--- | :--- |
| `01` | Đã che thông tin cá nhân, khóa bí mật và thông tin thanh toán trên ảnh và bảng | `[ ]` |
| `02` | Toàn bộ dấu thời gian thống nhất theo múi giờ `UTC` | `[ ]` |
| `03` | Mỗi phát hiện đều gắn mã bằng chứng, `Admiralty Code` và giới hạn suy luận | `[ ]` |
| `04` | Danh sách `hash SHA-256` khớp với gói lưu trữ `evidence.sha256` | `[ ]` |
