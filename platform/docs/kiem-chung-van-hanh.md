# Kịch bản Kiểm chứng Quy trình Vận hành và 16 Ca Kiểm thử (`platform/`)

[Mục lục tài liệu](README.md) · [Trước: 05. Chấm điểm và KPI](05-cham-diem-va-kpi.md)

| Thuộc tính | Nội dung |
| :--- | :--- |
| Mã sản phẩm liên kết | `D07` (`platform/`) và `D08` ([quy-trinh-va-kpi-doanh-nghiep.md](../../deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md)) |
| Mục đích tệp | Mô tả kịch bản chạy thử tích hợp `2` chu kỳ ($T_1 \rightarrow T_2$) và bộ `16` kịch bản kiểm thử chấp nhận (`TC-01` đến `TC-16`) bao phủ an toàn, chịu lỗi, Pipeline 2 pha, Phishing, Upload và KPI |
| Hạ tầng mục tiêu giả lập | Tên miền `osint-lab-cs2.tech`, Cloud VM `203.0.113.10`, tệp PDF mẫu và kho mã nguồn mồi |
| Trạng thái | Đã khóa thiết kế (`README`, `01`–`05`); chờ hoàn thiện mã nguồn `platform/` (`D07`) để thực thi và ghi nhận bằng chứng |

## 1. Mục tiêu Kiểm chứng

Thử nghiệm vận hành `platform/` theo đúng quy trình đề xuất cho doanh nghiệp: khai báo Project và ROE trên Web/API, chạy phiên gốc ($T_1$) theo Pipeline 2 pha lưu vào `storage/osint.db`, tạo biến động phát sinh, chạy phiên $T_2$ để `Diff Engine` phát hiện cảnh báo `P0`, gửi thông báo qua **Discord Webhook**, đánh dấu khắc phục (`resolved_at`) để tự động tính `kpi_summary.json` (`GET /api/projects/{id}/kpi`, công thức tại [05-cham-diem-va-kpi.md](05-cham-diem-va-kpi.md)) và xuất đồng thời báo cáo `HTML`, `JSON` và `CSV`.

## 2. Kịch bản Chạy Thử `2` Chu kỳ (`T1` đến `T2`)

| Chu kỳ | Thao tác thực hiện trên `platform/` | Kết quả kiểm chứng cần đạt |
| :--- | :--- | :--- |
| **Chu kỳ `T1` (Phiên tham chiếu gốc)** | Tạo Project trên `/projects` với `allowed_scope` gồm `osint-lab-cs2.tech`, `203.0.113.10` và kho mã nguồn mẫu; chạy phiên `scan_id = 1` (Pipeline 2 pha) và tải thử tệp PDF qua `/upload-scan` | Lưu tệp thô vào `storage/raw/` kèm SHA-256 trong `raw_results`, chuẩn hóa vào `storage/osint.db` và xuất báo cáo `HTML`, `JSON` và `CSV` phiên gốc |
| **Tạo biến động giả lập** | Mở thêm cổng `8080/tcp` trên Cloud VM hoặc thêm `01` `subdomain` thử nghiệm mới | Tạo ra thay đổi bề mặt tấn công thực tế giữa `T1` và `T2` |
| **Chu kỳ `T2` (`Diff` và Cảnh báo `P0`)** | Chạy phiên `scan_id = 2`; bộ `Diff Engine` đối chiếu $A(S_2)$ với $A(S_1)$ trong `osint.db` | Chỉ ra đúng `NEW_ASSET` mức `P0`, tự gửi cảnh báo 5 trường qua Discord Webhook (và ghi `storage/alerts.log`), cập nhật `GET /api/projects/{id}/kpi` |
| **Đóng sự cố và đo `MTTR`** | Đóng cổng `8080/tcp`, bấm nút `Resolved` trên màn hình `Assets` (ghi `resolved_at`) và xuất lại `kpi_summary.json` | Chứng minh trọn vẹn vòng đời phát hiện, cảnh báo, khắc phục và tự động đo `MTTR` (`KPI-02`) cùng tỷ lệ `KPI-06`/`KPI-07` |

## 3. Bộ 16 kịch bản kiểm thử chấp nhận (`TC-01` đến `TC-16`)

Bộ kiểm thử bao phủ đầy đủ 5 nhóm yêu cầu: rào cản an toàn thực thi (`TC-01`–`TC-04`), lưu bằng chứng và chịu lỗi cục bộ (`TC-05`–`TC-08`), chuẩn hóa và chống nâng điểm ảo (`TC-09`–`TC-10`), biến động và báo cáo (`TC-11`–`TC-12`), cùng các năng lực vận hành doanh nghiệp (`TC-13`–`TC-16`).

| Mã TC | Hạng mục kiểm thử | Đầu vào / Thao tác kiểm thử | Kết quả kỳ vọng |
| :---: | :--- | :--- | :--- |
| `TC-01` | Chặn ngoài ROE | Gửi `POST /api/projects/{id}/scans` với `other-domain.com` hoặc `evil-osint-lab-cs2.tech` | Từ chối `HTTP 403`, không tạo bản ghi `tool_runs` |
| `TC-02` | Phòng vệ SSRF nội bộ | Truyền `127.0.0.1` hoặc `169.254.169.254` với `target_type="ip"` (`ALLOW_PRIVATE_IP=false`) | `Scope Guard` từ chối `HTTP 403`, không tạo tiến trình con |
| `TC-03` | Chống chèn lệnh shell | Truyền `target="osint-lab-cs2.tech; id"` khi khởi tạo phiên quét | `Scope Guard` và `shell=False` chặn ngay tại cửa |
| `TC-04` | Che khóa API trong log | Gây lỗi Adapter `shodan` khi đã nạp `SHODAN_API_KEY` | Khóa trong `error_msg` và log thay bằng `[REDACTED]` |
| `TC-05` | Lưu thô trước xử lý | Chạy `subfinder` và đưa dòng JSONL hỏng ở bước phân tích | Tệp thô vẫn lưu trong `storage/raw/` kèm SHA-256 trong `raw_results` |
| `TC-06` | Mã thoát Gitleaks | Quét kho mẫu chứa khóa giả (`repo_path`, mã thoát `1`) | Ghi nhận `completed`; bí mật lưu dạng 4 ký tự đầu + 12 ký tự SHA-256 |
| `TC-07` | Vượt giới hạn chờ | Đặt `timeout` 5 giây cho `amass` trên mục tiêu lớn | Gọi `terminate()`/`kill()`, không còn tiến trình mồ côi, gắn `partial_timeout` |
| `TC-08` | Thiếu hạn mức Shodan | Xóa `SHODAN_API_KEY` trong phiên quét đa công cụ | `shodan` ghi `skipped_quota`; các công cụ còn lại chạy đạt `PARTIAL_SUCCESS` |
| `TC-09` | Gộp trùng giữ nguồn | Chạy `subfinder`, `amass`, `crtsh` tìm trùng 1 subdomain | Bảng `assets` giữ 1 dòng duy nhất; `asset_sources` giữ đủ 3 nguồn |
| `TC-10` | Chống nâng điểm ảo | `subfinder` và `crtsh` cùng đọc CT log, chưa qua `httpx` | Không tự nâng `A1`; giữ mức `B2` cho tới khi có xác minh tách kênh |
| `TC-11` | Diff chu kỳ $T_1 \rightarrow T_2$ | Mở cổng `8080/tcp` giữa hai lần quét `203.0.113.10` | Phát hiện `NEW_ASSET (P0)` dưới 1 giây trên Web và `/api/scans/{id}/diff` |
| `TC-12` | Xuất báo cáo HTML, JSON & CSV | Gọi `GET /api/scans/{id}/report` với `format=html`, `json` và `csv` | Xuất đủ bảng tài sản, chỉ số trùng lặp, SHA-256 và tệp `.csv` (`UTF-8 BOM`) mở chuẩn tiếng Việt trên Excel |
| `TC-13` | Pipeline 2 pha, Header/TLS & SPF/DMARC/RDAP | Quét `domain` có subdomain mới thiếu `HSTS`/`CSP`, TLS $\le 30$ ngày hoặc miền thiếu `DMARC`/sắp hết hạn `RDAP` | Pha 2 `httpx` tự nhận danh sách từ Pha 1; hệ thống gắn cảnh báo `P1` đúng từng hạng mục |
| `TC-14` | Thiếu binary, Phishing & Suppress | Ẩn `amass` khỏi `PATH`; chạy `phishing_monitor` (`Risk Score >= 50`); bấm `Suppress` cho `FP_MARKMONITOR` rồi chạy lại $T_2$ | `amass` ghi `tool_missing` không sập web; Phishing `LIVE` gắn `A1` + `P0`; mục `suppressed` không báo lặp ở $T_2$ |
| `TC-15` | Upload PDF & `schedule_default` | Gửi `.pdf` ($\le 50$ MB) và `.exe` tới `/upload-scan`; kích hoạt thử 1 lượt quét định kỳ | `.pdf` lưu `storage/raw/uploads/<uuid>.pdf` + SHA-256; `.exe` bị chặn; lịch tự động chỉ chạy nhóm `schedule_default=true` (không tự chạy `maigret`/`holehe`) |
| `TC-16` | Login, Test Webhook, Audit Log & KPI | Bật `AUTH_ENABLED=true`; bấm `Test Webhook`, duyệt `Reject` + `Resolved`; gọi `/api/projects/{id}/kpi` | Chặn truy cập chưa login; Discord nhận tin thử; `storage/audit.log` ghi đủ thao tác; tính đúng `MTTR`/`FP Rate` trong `kpi_summary.json` |
