# Biểu mẫu Nhật trình Điều tra OSINT — Case Study 3

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Dấu thời gian và tên miền/IP trong nhật trình dưới đây là giá trị mô phỏng chuẩn; cập nhật lại sau khi chạy thật trên Kali Linux.

## 1. Thông tin Phiên Điều tra

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã vụ việc | `OSINT-CASE-03` |
| Mã phiên | `CS3-SESSION-01` |
| Người thực hiện | `Đỗ Duy Đông`, `Nguyễn Phan Hùng Linh` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Môi trường thực thi | Windows 11 (Proton VPN), Whonix Gateway, Kali Linux VM (`clean-baseline`), `Container CS3` |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` (Mục `3.3`) |
| Thời điểm bắt đầu (`UTC`) | `Ngày D (07:30:00 UTC)` |
| Thời điểm kết thúc (`UTC`) | `Ngày D (08:50:10 UTC)` |
| Tệp bảng băm toàn vẹn | `evidence.sha256` |

## 2. Dòng Thời gian Thao tác

| STT | Thời điểm (`UTC`) | Giai đoạn | Công cụ | Lệnh hoặc truy vấn thực thi | Tệp đầu ra | `Hash SHA-256` | Kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `Ngày D 07:30:00Z` | Chuẩn bị | `mkdir`, `export` | `mkdir -p ~/osint-cases/case-03/{raw,logs,scripts,screenshots}` | Thư mục phiên | Không áp dụng | Khởi tạo sạch, nạp `VT_API_KEY` |
| `02` | `Ngày D 07:35:00Z` | Thu thập | `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, `phishing_monitor.py` | Thu thập `4` nguồn và chạy `python3 scripts/phishing_monitor.py` | `raw/candidates_scored.json`, `raw/alerts.json` | `Chờ chạy thật` | `06` cảnh báo `>= 60` điểm |
| `03` | `Ngày D 08:00:00Z` | Xác minh | `VirusTotal`, `urlscan.io` | Vòng lặp API v3 `sleep 16` cho `raw/sample_12_domains.txt` | `raw/vt_checks.json` | `Chờ chạy thật` | `05 TP`, `05 FP`, `02 Needs Review` |
| `04` | `Ngày D 08:30:00Z` | Pivot | `whois`, `dig`, `ipinfo.io`, `shodan` | Pivot `raw/tp_domains.txt` và `shodan host` | `raw/infra_pivot.txt` | `Chờ chạy thật` | `02` domain chung IP `198.51.100.45` |
| `05` | `Ngày D 08:50:10Z` | Đóng gói | `sha256sum`, `tar` | `find raw/ logs/ scripts/ screenshots/ -type f \| sort \| xargs sha256sum > evidence.sha256` | `evidence.sha256` | `Chờ chạy thật` | Hoàn tất khóa toàn vẹn |

## 3. Kết quả Âm, Giới hạn Kỹ thuật và Ngoại lệ

| Thời điểm (`UTC`) | Công cụ hoặc nguồn | Hiện tượng | Hướng xử lý |
| :--- | :--- | :--- | :--- |
| `Ngày D 08:05:00Z` | `VirusTotal API v3` | Trả `00 / 93` cho `05` tên miền `False Positive` và `02` `Needs Review` | Đối chiếu thêm ảnh `urlscan.io` để phân tách `False Positive` vs `Needs Review` |
| `Ngày D 08:15:00Z` | `urlscan.io` | `02` tên miền mới cấp SSL chưa có dữ liệu chụp | Giữ ở hàng đợi `Needs Review` kiểm tra lại sau `24 giờ` |

## 4. Xác nhận Bàn giao Cuối Phiên

| Hạng mục kiểm tra | Trạng thái | Người xác nhận | Thời điểm (`UTC`) |
| :--- | :--- | :--- | :--- |
| Khớp toàn bộ `hash SHA-256` trong `evidence.sha256` với tệp trong `raw/`, `logs/`, `scripts/`, `screenshots/` | `[ ]` | `Đỗ Duy Đông` | `Chờ chạy thật` |
| Đã xóa khóa `VT_API_KEY` khỏi phiên terminal và không mở trực tiếp URL phishing | `[x]` | `Nguyễn Phan Hùng Linh` | `Chờ chạy thật` |
| Đã khôi phục môi trường thực thi về trạng thái sạch ban đầu | `[ ]` | `Đỗ Duy Đông` | `Chờ chạy thật` |
