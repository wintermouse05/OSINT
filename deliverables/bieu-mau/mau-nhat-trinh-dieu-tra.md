# Biểu mẫu Nhật trình Điều tra OSINT

## 1. Thông tin Phiên Điều tra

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

## 2. Dòng Thời gian Thao tác

| STT | Thời điểm (`UTC`) | Giai đoạn | Công cụ | Lệnh hoặc truy vấn thực thi | Tệp đầu ra | `Hash SHA-256` | Kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Chuẩn bị]` | `[mkdir, date]` | `[Lệnh thực thi]` | `[Thư mục phiên]` | `[Không áp dụng]` | `[Thành công]` |
| `02` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Thu thập]` | `[Công cụ 1]` | `[Lệnh thực thi]` | `[raw/..., logs/...]` | `[8 ký tự đầu hoặc đủ 64]` | `[N bản ghi]` |
| `03` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Xác minh]` | `[Công cụ 2]` | `[Lệnh thực thi]` | `[raw/..., logs/...]` | `[8 ký tự đầu hoặc đủ 64]` | `[Kết quả]` |
| `04` | `[YYYY-MM-DDTHH:MM:SSZ]` | `[Đóng gói]` | `[sha256sum]` | `[Lệnh tạo hash]` | `[evidence.sha256]` | `[8 ký tự đầu hoặc đủ 64]` | `[Hoàn tất]` |

## 3. Kết quả Âm, Giới hạn Kỹ thuật và Ngoại lệ

| Thời điểm (`UTC`) | Công cụ hoặc nguồn | Hiện tượng | Hướng xử lý |
| :--- | :--- | :--- | :--- |
| `[YYYY-MM-DDTHH:MM:SSZ]` | `[Tên nguồn]` | `[Lỗi 429 / timeout / 0 kết quả]` | `[Tạm dừng / đổi nguồn / ghi nhận]` |

## 4. Xác nhận Bàn giao Cuối Phiên

| Hạng mục kiểm tra | Trạng thái | Người xác nhận | Thời điểm (`UTC`) |
| :--- | :--- | :--- | :--- |
| Khớp toàn bộ `hash SHA-256` trong `evidence.sha256` với tệp trong `raw/`, `logs/`, `screenshots/` | `[ ]` | `[Họ tên]` | `[YYYY-MM-DDTHH:MM:SSZ]` |
| Đã xóa khóa `API` tạm thời khỏi phiên và che thông tin cá nhân trên ảnh chụp | `[ ]` | `[Họ tên]` | `[YYYY-MM-DDTHH:MM:SSZ]` |
| Đã khôi phục môi trường thực thi về trạng thái sạch ban đầu | `[ ]` | `[Họ tên]` | `[YYYY-MM-DDTHH:MM:SSZ]` |
