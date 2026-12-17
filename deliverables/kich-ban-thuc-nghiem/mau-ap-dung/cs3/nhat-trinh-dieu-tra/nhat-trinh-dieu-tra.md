# Biểu mẫu nhật trình điều tra OSINT

## 1. Thông tin phiên điều tra

Thông tin định danh phiên điều tra và môi trường thực thi cho Case Study 3 được ghi nhận tại Bảng 1.

**Bảng 1:** Thông tin định danh phiên điều tra OSINT.

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã vụ việc | `OSINT-CASE-03` |
| Mã phiên | `2026-12-15T18-19-48Z` (`T1`) và `2026-12-15T18-23-24Z` (`T2`) |
| Người thực hiện | `Đỗ Duy Đông`, `Nguyễn Phan Hùng Linh` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Môi trường thực thi | Windows 11 với Proton VPN, Whonix Gateway (`TorExit=45.66.35.20`), Kali Linux VM (`clean-baseline`), `Container CS3` |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` |
| Thời điểm bắt đầu (`UTC`) | `2026-12-15T18:19:48Z` |
| Thời điểm kết thúc (`UTC`) | `2026-12-15T19:48:20Z` |
| Tệp bảng băm toàn vẹn | `manifest.sha256` và `case-03-2026-12-15T18-23-24Z-evidence.tar.gz.sha256` |

## 2. Dòng thời gian thao tác

Toàn bộ câu lệnh thực thi, tệp đầu ra và mã băm kiểm chứng theo thứ tự thời gian được ghi nhận tại Bảng 2.

**Bảng 2:** Nhật trình dòng thời gian thao tác và kiểm chứng toàn vẹn.

| STT | Thời điểm (`UTC`) | Giai đoạn | Công cụ | Lệnh hoặc truy vấn thực thi | Tệp đầu ra | `Hash SHA-256` | Kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `2026-12-15T18:19:48Z` | Thu thập `T1` | `cs3_step1_collect.sh` | `RESET_STATE=1 bash /media/sf_osint_scripts/cs3_step1_collect.sh` | `alerts/alerts_all.json`, `logs/monitor.log` | Đã thay ở phiên `T2` | `3.008` ứng viên, `1.260` cảnh báo mới |
| `02` | `2026-12-15T18:23:24Z` | Thu thập `T2` | `cs3_step1_collect.sh` | `bash /media/sf_osint_scripts/cs3_step1_collect.sh` | `logs/collection.log`, `alerts/sample_12_domains.txt` | `ea0e7e72`, `b24c0ca5` | `3.008` ứng viên, `0` cảnh báo mới |
| `03` | `2026-12-15T18:28:51Z` | Kiểm chứng | `cs3_step2_verify.sh` | `bash /media/sf_osint_scripts/cs3_step2_verify.sh` | `enriched/vt_checks.json`, `enriched/evaluation_summary.json` | `a12fd0c3`, `2d1de849` | `08 TP`, `05 FP`, `17 Needs_Review` |
| `04` | `2026-12-15T19:13:10Z` | Pivot hạ tầng | `infra_analyzer.py` | Gọi trong `cs3_step2_verify.sh` với `PIVOT_LIMIT=50` | `enriched/infra_pivot.txt`, `enriched/infra_report.json` | `8e3ce6dd`, `1856e621` | `50` mục tiêu, `01` cụm IP `99.83.176.46` |
| `05` | `2026-12-15T19:48:20Z` | Đóng gói | `sha256sum`, `tar` | Tạo `manifest.sha256` và nén gói bằng chứng | `case-03-2026-12-15T18-23-24Z-evidence.tar.gz` | `954ad6e7` | Khóa toàn vẹn `26` tệp kết quả |

## 3. Kết quả âm, giới hạn kỹ thuật và ngoại lệ

Các truy vấn không có kết quả, lỗi giới hạn tốc độ hoặc sự cố kỹ thuật được ghi nhận tại Bảng 3.

**Bảng 3:** Ghi nhận kết quả âm và ngoại lệ kỹ thuật trong phiên.

| Thời điểm (`UTC`) | Công cụ hoặc nguồn | Hiện tượng | Hướng xử lý |
| :--- | :--- | :--- | :--- |
| `2026-12-15T18:23:24Z` | `crt.sh` và `PhishTank` | `crt.sh` gặp `HTTP 429` liên tiếp `2` lần ở vòng lặp mục tiêu; `PhishTank` trả `HTTP 403` | Dừng sớm vòng lặp mục tiêu `crt.sh` và giữ nguồn `OpenPhish`, `Phishing.Database` |
| `2026-12-15T18:28:51Z` | `urlscan.io` API | Trả trạng thái `SKIP` ở bước thu thập tự động | Mở trang kết quả `urlscan.io` qua `Firefox Container CS3` để lấy bằng chứng |

## 4. Xác nhận bàn giao cuối phiên

Các hạng mục kiểm tra toàn vẹn và xuất gói bằng chứng trước khi kết thúc phiên được xác nhận tại Bảng 4.

**Bảng 4:** Bảng kiểm xác nhận bàn giao cuối phiên điều tra.

| Hạng mục kiểm tra | Trạng thái | Người xác nhận | Thời điểm (`UTC`) |
| :--- | :---: | :--- | :--- |
| Khớp toàn bộ `hash SHA-256` trong `manifest.sha256` với `26` tệp trong phiên | `[x]` | `Đỗ Duy Đông` | `2026-12-15T19:48:20Z` |
| Đã nạp `VT_API_KEY` qua `.env` chỉ đọc và che thông tin nhạy cảm trên ảnh chụp | `[x]` | `Nguyễn Phan Hùng Linh` | `2026-12-15T19:48:20Z` |
| Đã xuất gói `.tar.gz` và `.sha256` sang `<VM_EXCHANGE_DIR>` qua cơ chế ngắt mạng | `[x]` | `Đỗ Duy Đông` | `2026-12-15T20:34:39Z` |
