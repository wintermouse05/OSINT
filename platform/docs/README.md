# Tài liệu Thiết kế và Vận hành Nền tảng Điều phối OSINT (`platform/`)

> **Mục đích thư mục:** Tập hợp đầy đủ các quyết định kiến trúc, đặc tả chức năng, quy tắc an toàn và hướng dẫn triển khai cho phân hệ `osint/platform/` (`D07`) theo trình tự **từ tổng quát đến chi tiết**. Mọi thành phần đều trình bày rõ **mức độ cần thiết và tác dụng thực tế** trước khi đi vào **thiết kế kỹ thuật**, giúp người đọc nắm trọn luồng hệ thống, kiểm tra thiếu sót và dễ dàng mở rộng.

## 1. Bản đồ 5 khối cốt lõi của hệ thống

Toàn bộ nền tảng điều phối (`Orchestrator`) xoay quanh một bộ mã nguồn Python duy nhất trong `osint/platform/`, tổ chức thành 5 khối xử lý nối tiếp nhau:

1. **Khối Kiểm soát phạm vi (`Scope Guard` / ROE):** Kiểm tra mục tiêu đầu vào có thuộc danh sách được phép của dự án hay không, chặn IP nội bộ (SSRF) và ký tự chèn lệnh shell trước khi chạy bất kỳ công cụ nào.
2. **Khối Điều phối & Kết nối công cụ (`Runner` + `Adapters`):** Thực thi theo **Pipeline 2 pha** (Pha 1 thu thập thực thể $\rightarrow$ Pha 2 kiểm chứng trạng thái sống, thiếu Security Headers, hạn chứng chỉ TLS, kiểm tra DNS `SPF`/`DMARC` và hạn tên miền `RDAP`) với giới hạn `asyncio.Semaphore(4)`, phân tách công cụ chạy định kỳ 24/7 và theo vụ việc (`schedule_default`), hỗ trợ cụm Phishing (CS3), tải tệp PDF/DOCX trực tiếp cho `exiftool` và cô lập lỗi cục bộ.
3. **Khối Lưu trữ bằng chứng & Chuẩn hóa (`Raw Store` + `Normalizer` + `SQLite`):** Lưu nguyên văn đầu ra thô vào `raw/` kèm mã băm SHA-256 trước khi chuẩn hóa, gộp trùng lặp và chấm điểm tin cậy Admiralty Code vào cơ sở dữ liệu SQLite 6 bảng, kèm nhật ký kiểm toán thao tác `storage/audit.log`.
4. **Khối So sánh biến động, KPI & Báo cáo (`Diff Engine` + `KPI` + `Reporter`):** Đối chiếu hai chu kỳ quét ($T_1 \rightarrow T_2$) để phát hiện tài sản mới mức ưu tiên `P0`/`P1`/`P2`, hỗ trợ loại trừ có lý do (`Allowlist`/`Suppress`), ghi nhận trạng thái khắc phục (`resolved_at`) để tự tính `kpi_summary.json` (`MTTR`, tỷ lệ cảnh báo giả), gửi cảnh báo Discord Webhook (kèm nút `Test Webhook`) và kết xuất báo cáo `HTML`, `JSON` và `CSV`.
5. **Khối Giao diện & Đóng gói triển khai (`Web Dashboard` + `Docker`):** Cung cấp 6 khu vực giao diện quản trị (Jinja2 + Bootstrap 5 + HTMX) cùng gói `Dockerfile`/`docker-compose.yml` để triển khai trong một lệnh cho doanh nghiệp vừa và nhỏ (SME).

## 2. Ví dụ luồng hoạt động xuyên suốt (End-to-End Walkthrough)

Để hình dung toàn bộ hệ thống vận hành trong thực tế, xét kịch bản kiểm chứng mục tiêu giả lập `osint-lab-cs2.tech` (IP `203.0.113.10`) qua hai chu kỳ $T_1 \rightarrow T_2$:

```mermaid
flowchart LR
    S1["1. Tạo Project + ROE<br/>allowed_scope: osint-lab-cs2.tech"] --> S2["2. Chạy phiên T1<br/>Scope Guard duyệt -> Runner chạy Adapter"]
    S2 --> S3["3. Lưu Raw SHA-256<br/>+ Chuẩn hóa vào SQLite (6 bảng)"]
    S3 --> S4["4. Xem Assets & Review<br/>Gộp trùng, chấm Admiralty A1/B2"]
    S4 --> S5["5. Chạy phiên T2<br/>(Phát sinh cổng 8080/tcp mới)"]
    S5 --> S6["6. Diff Engine & Report<br/>Cảnh báo P0 -> Webhook + HTML/JSON/CSV"]
```
- **Bước 1 — Khởi tạo Project và ROE:** Người vận hành mở `http://127.0.0.1:8000/projects`, tạo dự án `CS2-EASM`, nhập mã phê duyệt `ROE-2026-CS2`, thời hạn hiệu lực và phạm vi cho phép `["osint-lab-cs2.tech", "203.0.113.10"]`. Nếu nhập nhầm `evil-lab.tech` hoặc `127.0.0.1`, hệ thống từ chối ngay tại cửa với mã `HTTP 403`.
- **Bước 2 — Kích hoạt phiên quét $T_1$ (`scan_id = 1`) theo Pipeline 2 pha:** Chọn loại mục tiêu `domain` (`osint-lab-cs2.tech`). Giao diện tự lọc và hiển thị các Adapter hỗ trợ `domain`. **Pha 1 (Discovery)** chạy song song `subfinder`, `amass`, `crtsh`, `theharvester` và `phishing_monitor` (tối đa 4 luồng); sau khi gộp danh sách subdomain/IP mới phát hiện, **Pha 2 (Enrichment)** tự động đưa toàn bộ danh sách đó vào `httpx` (kiểm tra `is_live`, thiếu Security Headers, hạn chứng chỉ TLS) và `shodan`. Ngoài ra, nhân viên có thể tải trực tiếp tệp PDF/DOCX lên Web để quét metadata bằng `exiftool`.
- **Bước 3 — Lưu thô, chuẩn hóa và khử trùng:** Giả sử cả `subfinder` và `crtsh` đều tìm thấy `api.osint-lab-cs2.tech`. Hệ thống ghi 2 tệp gốc vào `storage/raw/` kèm 2 mã băm SHA-256 trong `raw_results`, sau đó gộp về **1 dòng duy nhất** trong bảng `assets` và ghi **2 dòng truy vết nguồn** trong `asset_sources` (đủ điều kiện kiểm chứng độc lập để nâng điểm Admiralty).
- **Bước 4 — Rà soát và đối chiếu công cụ:** Trên màn hình `Assets` (gồm 7 cột: Loại, Giá trị, Nguồn phát hiện, Trạng thái sống, Admiralty, Mức ưu tiên, Trạng thái duyệt + SHA-256), nhà phân tích lọc nhanh theo `P0`/`Chờ duyệt`/`Live` và bấm `Verify`, `Reject`, `Suppress` (loại trừ có lý do để tránh báo lặp như `FP_MARKMONITOR`) hoặc `Resolved` (ghi `resolved_at` phục vụ đo `MTTR`). Mọi thao tác quản trị đều tự ghi vào `storage/audit.log`. Trên màn hình `Comparison`, hệ thống tự tính thời gian chạy, số tài sản đóng góp riêng và tỷ lệ trùng lặp giữa các công cụ.
- **Bước 5 — Chạy phiên quét $T_2$ (`scan_id = 2`) và phát hiện biến động:** Sau khi trên máy chủ mục tiêu xuất hiện thay đổi mới (ví dụ mở thêm dịch vụ `203.0.113.10:8080/tcp`), hệ thống chạy chu kỳ $T_2$ trên cùng mục tiêu đó (bấm nút trực tiếp trên Web trong Lab/demo, và chạy định kỳ qua `APScheduler` ở doanh nghiệp chỉ với nhóm công cụ `schedule_default=true`). Bộ `Diff Engine` lấy $A(S_2) \setminus A(S_1)$, bỏ qua các mục đã `suppressed`, phát hiện `NEW_ASSET: 203.0.113.10:8080/tcp` và gắn cảnh báo mức **`P0`**.
- **Bước 6 — Cảnh báo, tính KPI và kết xuất hồ sơ:** Khi phát sinh `P0`, hệ thống gửi thông báo gồm 5 trường (Dự án, Mức độ, Phát hiện mới, Nguồn/Lý do, Thời gian UTC + SHA-256) qua **Discord Webhook** (đọc từ `WEBHOOK_URL` trong `.env`, có nút `Test Webhook` kiểm tra kết nối; ghi thêm vào `storage/alerts.log`), tự tổng hợp chỉ số đo lường (`kpi_summary.json`) và xuất đầy đủ **3 định dạng đầu ra**: `HTML` (đọc/in cho quản lý), `JSON` (lưu trữ/nạp SIEM) và `CSV` (`UTF-8 BOM` mở bằng Excel) kèm đầy đủ danh mục mã băm SHA-256.

## 3. Lộ trình đọc tài liệu theo trình tự (Tổng quát đến Chi tiết)

| Thứ tự | Tệp tài liệu                                                                   | Mức độ       | Nội dung chính                                                                                                                                                                              |
| :------: | :-------------------------------------------------------------------------------- | :-------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|    1    | [01-tong-quan-va-quyet-dinh-kien-truc.md](01-tong-quan-va-quyet-dinh-kien-truc.md) | Tổng quát     | Bài toán, ranh giới 5 khối nhóm thực hiện và 3 khối hạ tầng doanh nghiệp, lựa chọn công nghệ Mức 2, sơ đồ tổng thể và cấu trúc mã nguồn.                           |
|    2    | [02-dac-ta-chuc-nang-va-api.md](02-dac-ta-chuc-nang-va-api.md)                     | Chức năng     | Tác dụng và chi tiết 6 khu vực giao diện Web, 8 REST API lõi + 7 API vận hành kèm mẫu JSON Request/Response, lược đồ 6 bảng SQLite và thuật toán Diff.                      |
|    3    | [03-an-toan-roe-va-mo-rong.md](03-an-toan-roe-va-mo-rong.md)                       | Kỹ thuật lõi | Sự cần thiết của ROE, 6 loại `target_type`, 6 quy tắc mã nguồn an toàn/chịu lỗi (thiếu tool, timeout, XSS, che bí mật) và 4 nguyên tắc mở rộng `BasePlugin`.           |
|    4    | [04-trien-khai-lab-va-doanh-nghiep.md](04-trien-khai-lab-va-doanh-nghiep.md)       | Vận hành      | Quy trình chạy trên Kali + Whonix (Shared Folder, `127.0.0.1:8000`), kiểm chứng Docker trên Windows Host, quy chuẩn `.env`, `config.yaml` và 3 cấp độ triển khai an toàn cho doanh nghiệp. |
|    5    | [05-cham-diem-va-kpi.md](05-cham-diem-va-kpi.md)                                   | Định lượng    | Khái niệm `TP`/`FP`/`FN`/`TN`, `Unique`/`Overlap`, quy tắc `Admiralty Code`, `P0`/`P1`/`P2`, thực nghiệm ngưỡng `Risk Score >= 50` và 7 chỉ số KPI từ SQLite. |
|    6    | [kiem-chung-van-hanh.md](kiem-chung-van-hanh.md)                                   | Kiểm thử      | Kịch bản kiểm chứng vận hành 2 chu kỳ ($T_1 \rightarrow T_2$) và bộ 16 kịch bản kiểm thử chấp nhận (`TC-01` đến `TC-16`). |

## 4. Liên kết tài liệu tham khảo nội bộ

- Cẩm nang học tập và đối chiếu mã nguồn từng tầng công nghệ: [platform_tim_hieu.md](../../_local/platform/platform_tim_hieu.md)
- Đặc tả thiết kế trong báo cáo tổng kết: [04-chuong4.tex](../../deliverables/bao-cao-tong-ket/tex/04-chuong4.tex)
- Đề cương chính thức: [DE-CUONG-CHINH-THUC.md](../../OSINT-Wiki/00-dieu-hanh/DE-CUONG-CHINH-THUC.md)
