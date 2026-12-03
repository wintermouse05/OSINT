# Biểu mẫu Nhật trình Điều tra OSINT — Case Study 1

## 1. Thông tin Phiên Điều tra

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã vụ việc | `OSINT-CASE-01` |
| Mã phiên | `CS1-SESSION-01` |
| Người thực hiện | `Nguyễn Phan Hùng Linh`, `Lương Văn Dũng` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Môi trường thực thi | Windows 11 (Proton VPN), Whonix Gateway, Kali Linux VM (`clean-baseline`) |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` (Mục `3.1`) |
| Thời điểm bắt đầu (`UTC`) | `2026-11-07T14:26:31Z` |
| Thời điểm kết thúc (`UTC`) | `2026-11-11T00:00:00Z` |
| Tệp bảng băm toàn vẹn | `evidence.sha256` |

## 2. Dòng Thời gian Thao tác

| STT | Thời điểm (`UTC`) | Giai đoạn | Công cụ | Lệnh hoặc truy vấn thực thi | Tệp đầu ra | `Hash SHA-256` | Kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `2026-11-07T14:26:31Z` | Chuẩn bị | `mkdir`, `git` | `mkdir -p ~/osint-cases/case-01/{raw,logs,screenshots}` | Thư mục phiên | Không áp dụng | Khởi tạo sạch |
| `02` | `2026-11-07T14:27:00Z` | Thu thập | `gitleaks` | `gitleaks detect --source . --report-path raw/gitleaks_report.json -v` | `gitleaksRp.png` | `Thất lạc tệp raw` | `01` khóa giả AWS dòng `8` |
| `03` | `2026-11-07T14:27:22` (giờ Kali) | Thu thập | `scan_lab.py` | `python3 scan_lab.py --target osint-lab.duckdns.org --out raw/scan_log.json` | `scan_log.png` | `Thất lạc tệp raw` | Dork rỗng, HIBP skipped |
| `04` | `2026-11-07T14:28:00` (giờ Kali) | Xác minh | `sherlock` | `sherlock osinlab353 --timeout 10 --output raw/sherlock.txt` | `sherlock.png`, `sherlock` | `Chờ đối chiếu manifest` | `44` liên kết (`02` lab) |
| `05` | `2026-11-11T00:00:00Z` | Đóng gói | `Canarytokens` | Xuất CSV và ảnh bản đồ từ Canarytokens Portal | `canary_alerts.csv` | `Chờ đối chiếu manifest` | `50` cảnh báo / `41` IP |

## 3. Kết quả Âm, Giới hạn Kỹ thuật và Ngoại lệ

| Thời điểm (`UTC`) | Công cụ hoặc nguồn | Hiện tượng | Hướng xử lý |
| :--- | :--- | :--- | :--- |
| `2026-11-07T14:27:22` | `HaveIBeenPwned` | `Skipped (No API Key)` do yêu cầu API v3 trả phí | Ghi nhận giới hạn, không kết luận âm tính |
| `2026-11-07T14:27:22` | `DuckDuckGo Dork` | Không tìm thấy bài đăng Pastebin, Gist trả `03` URL nhiễu | Ghi nhận độ trễ index và cảnh báo gói `ddgs` |

## 4. Xác nhận Bàn giao Cuối Phiên

| Hạng mục kiểm tra | Trạng thái | Người xác nhận | Thời điểm (`UTC`) |
| :--- | :--- | :--- | :--- |
| Khớp toàn bộ `hash SHA-256` trong `evidence.sha256` với tệp trong `raw/`, `logs/`, `screenshots/` | `[ ]` | `Nguyễn Phan Hùng Linh` | `Chờ đóng gói lại` |
| Đã xóa khóa `API` tạm thời khỏi phiên và che thông tin cá nhân trên ảnh chụp (`duck-dns.png`) | `[x]` | `Lương Văn Dũng` | `2026-11-11T00:00:00Z` |
| Đã khôi phục môi trường thực thi về trạng thái sạch ban đầu | `[x]` | `Nguyễn Phan Hùng Linh` | `2026-11-11T00:00:00Z` |
