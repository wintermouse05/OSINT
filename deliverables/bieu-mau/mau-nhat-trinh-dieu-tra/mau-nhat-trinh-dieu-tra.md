# Biểu mẫu nhật trình điều tra OSINT

## 1. Thông tin phiên điều tra

Thông tin định danh phiên điều tra và môi trường thực thi được ghi nhận tại Bảng 1.

**Bảng 1:** Thông tin định danh phiên điều tra OSINT.

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã vụ việc | `[OSINT-CASE-XX]` |
| Mã phiên | `[SESSION-01]` |
| Người thực hiện | `[Họ tên]` |
| Người rà soát | `[Họ tên]` |
| Môi trường thực thi | `[Hệ điều hành, VPN/Proxy, trạng thái ban đầu]` |
| Tham chiếu `ROE` | `[Mã hoặc đường dẫn ROE]` |
| Thời điểm bắt đầu (`UTC`) | `[YYYY-MM-DDTHH:MM:SSZ]` |
| Thời điểm kết thúc (`UTC`) | `[YYYY-MM-DDTHH:MM:SSZ]` |
| Tệp bảng băm toàn vẹn | `[evidence.sha256]` |

## 2. Dòng thời gian thao tác

Toàn bộ câu lệnh thực thi, tệp đầu ra và mã băm kiểm chứng theo thứ tự thời gian được ghi nhận tại Bảng 2.

**Bảng 2:** Nhật trình dòng thời gian thao tác và kiểm chứng toàn vẹn.

| STT | Thời điểm (`UTC`) | Giai đoạn | Công cụ | Lệnh hoặc truy vấn thực thi | Tệp đầu ra | `Hash SHA-256` | Kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Chuẩn bị]` | `[mkdir, date]` | `[Lệnh thực thi]` | `[Thư mục phiên]` | `[Không áp dụng]` | `[Thành công]` |
| `02` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Thu thập]` | `[Công cụ 1]` | `[Lệnh thực thi]` | `[raw/..., logs/...]` | `[8 ký tự đầu hoặc đủ 64]` | `[N bản ghi]` |
| `03` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Xác minh]` | `[Công cụ 2]` | `[Lệnh thực thi]` | `[raw/..., logs/...]` | `[8 ký tự đầu hoặc đủ 64]` | `[Kết quả]` |
| `04` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Đóng gói]` | `[sha256sum]` | `[Lệnh tạo hash]` | `[evidence.sha256]` | `[8 ký tự đầu hoặc đủ 64]` | `[Hoàn tất]` |

## 3. Kết quả âm, giới hạn kỹ thuật và ngoại lệ

Các truy vấn không có kết quả, lỗi giới hạn tốc độ hoặc sự cố kỹ thuật được ghi nhận tại Bảng 3.

**Bảng 3:** Ghi nhận kết quả âm và ngoại lệ kỹ thuật trong phiên.

| Thời điểm (`UTC`) | Công cụ hoặc nguồn | Hiện tượng | Hướng xử lý |
| :--- | :--- | :--- | :--- |
| `[YYYY-MM-DDTHH:MM:SSZ]` | `[Tên nguồn]` | `[Lỗi 429 / timeout / 0 kết quả]` | `[Tạm dừng / đổi nguồn / ghi nhận]` |

## 4. Xác nhận bàn giao cuối phiên

Các hạng mục kiểm tra toàn vẹn và khôi phục môi trường trước khi kết thúc phiên được xác nhận tại Bảng 4.

**Bảng 4:** Bảng kiểm xác nhận bàn giao cuối phiên điều tra.

| Hạng mục kiểm tra | Trạng thái | Người xác nhận | Thời điểm (`UTC`) |
| :--- | :--- | :--- | :--- |
| Khớp toàn bộ `hash SHA-256` trong `evidence.sha256` với tệp trong `raw/`, `logs/`, `screenshots/` | `[ ]` | `[Họ tên]` | `[YYYY-MM-DDTHH:MM:SSZ]` |
| Đã xóa khóa `API` tạm thời khỏi phiên và che thông tin cá nhân trên ảnh chụp | `[ ]` | `[Họ tên]` | `[YYYY-MM-DDTHH:MM:SSZ]` |
| Đã khôi phục môi trường thực thi về trạng thái sạch ban đầu | `[ ]` | `[Họ tên]` | `[YYYY-MM-DDTHH:MM:SSZ]` |
