# Biểu mẫu Nhật trình Điều tra OSINT — Case Study 2

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Dấu thời gian và tên miền/IP trong nhật trình dưới đây là giá trị mô phỏng theo kế hoạch; thay bằng kết quả thật sau khi chạy lab.

## 1. Thông tin Phiên Điều tra

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã vụ việc | `OSINT-CASE-02` |
| Mã phiên | `CS2-SESSION-01` |
| Người thực hiện | `Đỗ Duy Đông`, `Trần Hữu Nghĩa` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Môi trường thực thi | Windows 11 (Proton VPN), Whonix Gateway, Kali Linux VM (`clean-baseline`), `Container CS2` |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` (Mục `3.2`) |
| Thời điểm bắt đầu (`UTC`) | `Ngày D+3 (08:05:12 UTC)` |
| Thời điểm kết thúc (`UTC`) | `Ngày D+7 (09:20:30 UTC)` |
| Tệp bảng băm toàn vẹn | `evidence.sha256` |

## 2. Dòng Thời gian Thao tác

| STT | Thời điểm (`UTC`) | Giai đoạn | Công cụ | Lệnh hoặc truy vấn thực thi | Tệp đầu ra | `Hash SHA-256` | Kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `Ngày D+3 08:05:12Z` | Chuẩn bị | `mkdir`, `date` | `mkdir -p ~/osint-cases/case-02/{raw,logs,screenshots}` | Thư mục phiên | Không áp dụng | Khởi tạo sạch |
| `02` | `Ngày D+3 08:06:00Z` | Thu thập | `subfinder`, `amass`, `crt.sh` | `subfinder -d osint-lab-cs2.tech ...` và `amass enum -passive ...` | `raw/all_subdomains.txt` | `Chờ chạy thật` | `Union` `06` `subdomain` |
| `03` | `Ngày D+3 08:22:10Z` | Xác minh | `dig`, `httpx-toolkit`, `curl` | `httpx-toolkit -l raw/all_subdomains.txt -tech-detect ...` và `curl -sI` | `raw/httpx_live.json`, `raw/headers.txt` | `Chờ chạy thật` | `04` web sống, `01` MX, `01` chết |
| `04` | `Ngày D+7 09:10:00Z` | Thu thập | `shodan`, `exiftool` | `shodan host 203.0.113.10` và `exiftool raw/company_profile.pdf` | `raw/shodan_host.txt`, `raw/exiftool_pdf.txt` | `Chờ chạy thật` | `04` `port` mở, lộ `Author` & GPS |
| `05` | `Ngày D+7 09:20:30Z` | Đóng gói | `sha256sum`, `tar` | `find raw/ logs/ screenshots/ -type f \| sort \| xargs sha256sum > evidence.sha256` | `evidence.sha256` | `Chờ chạy thật` | Hoàn tất khóa toàn vẹn |

## 3. Kết quả Âm, Giới hạn Kỹ thuật và Ngoại lệ

| Thời điểm (`UTC`) | Công cụ hoặc nguồn | Hiện tượng | Hướng xử lý |
| :--- | :--- | :--- | :--- |
| `Ngày D+3 08:25:00Z` | `dig` trên `old-test.` | Trả về `NXDOMAIN` | Khớp kịch bản `subdomain` chết sau khi xóa `A record` |
| `Ngày D+3 08:35:00Z` | `BuiltWith` | Chưa lập chỉ mục kịp lớp frontend của tên miền mới | Ghi nhận độ trễ crawler, đối chiếu bằng `URLScan` và `curl -sI` |

## 4. Xác nhận Bàn giao Cuối Phiên

| Hạng mục kiểm tra | Trạng thái | Người xác nhận | Thời điểm (`UTC`) |
| :--- | :--- | :--- | :--- |
| Khớp toàn bộ `hash SHA-256` trong `evidence.sha256` với tệp trong `raw/`, `logs/`, `screenshots/` | `[ ]` | `Đỗ Duy Đông` | `Chờ chạy thật` |
| Đã xóa khóa `API` tạm thời khỏi phiên và che thông tin cá nhân trên ảnh chụp (`tenten.vn`) | `[ ]` | `Trần Hữu Nghĩa` | `Chờ chạy thật` |
| Đã khôi phục môi trường thực thi về trạng thái sạch ban đầu | `[ ]` | `Đỗ Duy Đông` | `Chờ chạy thật` |
