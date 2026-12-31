# 03. An toàn, Kiểm soát ROE và Thiết kế Mở rộng

[Mục lục tài liệu](README.md) · [Trước: 02. Đặc tả Chức năng và API](02-dac-ta-chuc-nang-va-api.md) · [Tiếp theo: 04. Triển khai Lab và Doanh nghiệp](04-trien-khai-lab-va-doanh-nghiep.md)

## 1. Mức độ cần thiết và thiết kế `Scope Guard` (ROE động)

### 1.1. Tác dụng thực tế của ROE bên trong phần mềm

Văn bản ROE trên giấy xác định ranh giới pháp lý cho đợt kiểm thử; ngược lại, **`Scope Guard`** trong mã nguồn chuyển ranh giới đó thành cơ chế cưỡng chế kỹ thuật tự động. Hệ thống **không khóa cứng** tên miền phòng lab của nhóm vào mã nguồn. Thay vào đó, mỗi dự án (của nhóm nghiên cứu hoặc của doanh nghiệp) tự khai báo danh sách tài sản chính chủ được phép quét.

Khi thiếu `Scope Guard`, chỉ một thao tác gõ nhầm ký tự, dán nhầm danh sách mục tiêu hoặc đầu vào độc hại từ người dùng có thể khiến hệ thống kích hoạt đồng loạt công cụ quét vào tên miền bên thứ ba (gây rủi ro pháp lý) hoặc vào địa chỉ nội bộ `127.0.0.1` / `169.254.169.254` (lỗi SSRF).

### 1.2. Bốn trường khai báo ROE trên mỗi Project

1. **`roe_ref`:** Mã tham chiếu văn bản hoặc phiếu phê duyệt (ví dụ `ROE-2026-CS2` hoặc `TICKET-SOC-104`) phục vụ kiểm toán.
2. **`valid_from` / `valid_to`:** Khoảng thời gian có hiệu lực; hệ thống từ chối tạo phiên quét mới nếu vượt quá thời hạn cho phép.
3. **`allowed_scope`:** Danh sách mục tiêu hợp lệ theo 6 loại `target_type`.
4. **`scan_mode`:** Mặc định cố định ở mức `passive_safe` (chỉ chạy công cụ thu thập thụ động hoặc dò kiểm nhẹ có giới hạn tần suất `httpx -rl 5`, không tích hợp khai thác lỗ hổng).

### 1.3. Quy tắc kiểm tra cho 6 loại `target_type`

| STT | `target_type` | Công cụ áp dụng | Ví dụ trong `allowed_scope` |
| :---: | :--- | :--- | :--- |
| 1 | `domain` | `subfinder`, `amass`, `theharvester`, `crtsh`, `httpx`, `phishing_monitor` | `osint-lab-cs2.tech` |
| 2 | `ip` | `shodan`, `httpx` | `203.0.113.10` hoặc `203.0.113.0/24` |
| 3 | `username` | `maigret` | `osinlab353` |
| 4 | `email` | `holehe` | `dev@osint-lab-cs2.tech` |
| 5 | `repo_path` | `gitleaks` | `/home/kali/lab-repos/cs1-repo` hoặc URL Git cấp phép |
| 6 | `file_path` | `exiftool` | `/home/kali/lab-files/cs2-docs/` hoặc tệp tải lên qua Web |

**Chi tiết luật kiểm tra tự động của `Scope Guard` theo từng loại:**
- **`domain`:** So khớp ranh giới dấu chấm: cho phép khớp chính xác hoặc `*.osint-lab-cs2.tech`; chặn `evil-osint-lab-cs2.tech` (tránh lỗi so khớp đuôi chuỗi `endswith` thuần không kiểm tra dấu chấm).
- **`ip`:** Kiểm tra nằm trong IP/CIDR đã cấp phép; **mặc định chặn** RFC 1918 (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), Loopback (`127.0.0.1`) và Link-Local (`169.254.169.254`) trừ khi quản trị viên chủ động đặt `ALLOW_PRIVATE_IP=true` trong `.env`.
- **`username`:** Nằm trong danh sách ROE và khớp biểu thức chính quy an toàn (2–64 ký tự chữ, số, `.`, `_`, `-`).
- **`email`:** Đúng cú pháp email và khớp chính xác địa chỉ hoặc tên miền sau ký tự `@` nằm trong ROE.
- **`repo_path`:** Phân giải đường dẫn thực tế bằng `Path.resolve()` (chuẩn hóa đường dẫn tuyệt đối để loại bỏ `..` và symlink) bảo đảm nằm trong thư mục gốc cho phép, chặn vượt cấp `../../etc/passwd`; nếu là URL Git thì kiểm tra tên miền kho nằm trong `allowed_scope` và chỉ clone nông (`--depth 1`).
- **`file_path`:** Phân giải đường dẫn bằng `Path.resolve()` nằm trong thư mục cho phép; với tệp tải lên qua `/upload-scan`, chỉ chấp nhận đuôi `.pdf`, `.docx`, `.jpg`, `.png`, giới hạn $\le 50$ MB, lưu vào `storage/raw/uploads/<uuid>.<ext>` kèm tính mã băm SHA-256 (nhất quán nguyên tắc Raw-First).

*(Luật cứng luôn bật cho cả 6 loại: từ chối mọi chuỗi chứa ký tự điều hướng shell `;`, `&`, `|`, `` ` ``, `$`, `>`, `<` và trả về `HTTP 403` trước khi đưa vào hàng đợi.)*

## 2. Sáu quy tắc mã nguồn an toàn và chịu lỗi cục bộ

**Mức độ cần thiết:** Các công cụ OSINT mã nguồn mở phụ thuộc nhiều vào mạng Internet/Tor, giới hạn API bên thứ ba và biến môi trường hệ điều hành. Nếu không thiết kế cô lập lỗi, một công cụ thiếu tệp nhị phân hoặc quá giờ chờ có thể làm hỏng toàn bộ phiên quét hoặc làm lộ dữ liệu nhạy cảm.

| STT | Nguy cơ / Tình huống sự cố | Cơ chế phòng thủ bắt buộc | Kết quả xử lý mong đợi |
| :---: | :--- | :--- | :--- |
| 1 | Máy đích chưa cài một công cụ CLI hoặc chưa nạp khóa API | Trước khi chạy, kiểm tra `shutil.which(binary)` (tìm tệp thực thi trong biến `PATH` của hệ điều hành) và kiểm tra biến môi trường khóa API. | Gắn nhãn `tool_missing` hoặc `skipped_quota`; các Adapter còn lại tiếp tục chạy bình thường. |
| 2 | Công cụ treo quá giờ, dòng JSONL bị cắt dở hoặc mã thoát đặc thù | Bọc từng Adapter trong `try...except` với `timeout` cứng (30–180 giây); gọi `proc.terminate()` / `proc.kill()` trong `finally` (buộc kết thúc tiến trình con để không rò rỉ RAM); đọc JSONL theo từng dòng hợp lệ; riêng `gitleaks` quy ước cả mã thoát `0` và `1` là hợp lệ. | Phiên quét chuyển `PARTIAL_SUCCESS`, không rò rỉ tiến trình mồ côi và không mất dữ liệu đã thu. |
| 3 | Chèn lệnh hệ điều hành (Command Injection) | Cấm ký tự shell tại `Scope Guard`; truyền tham số dạng mảng `argv` vào `asyncio.create_subprocess_exec(..., shell=False)` (gọi thẳng tệp nhị phân qua nhân hệ điều hành, bỏ qua `/bin/sh` nên chuỗi chứa `;` không bao giờ chạy thành lệnh thứ 2). | Chuỗi độc hại như `lab.tech; rm -rf /` không bao giờ được trình thông dịch shell thực thi. |
| 4 | Lộ khóa API trong nhật ký hoặc lưu bí mật trần vào SQLite | Bộ lọc `core/redactor.py` thay giá trị khóa nhạy cảm (`key`, `token`, `apikey`, `authorization`, `bearer`) bằng `[REDACTED]`; chuỗi bí mật từ `gitleaks` chỉ lưu 4 ký tự đầu kèm 12 ký tự đầu mã băm SHA-256. | Tệp log và `osint.db` không lưu trữ mật khẩu hay khóa API nguyên văn. |
| 5 | Mã độc XSS từ dữ liệu OSINT bên ngoài (HTTP header, metadata) | Giữ nguyên `autoescape=True` của Jinja2 (tự động đổi `<` thành `&lt;`, `>` thành `&gt;` để mã `<script>` chỉ hiển thị dạng chữ thường); cấm tuyệt đối bộ lọc `\| safe` (vì `\| safe` tắt cơ chế thoát ký tự và cho trình duyệt chạy trực tiếp HTML/JS). | Nội dung HTML/JS độc hại hiển thị dưới dạng văn bản thuần trên trình duyệt. |
| 6 | Tràn RAM máy ảo 3584 MB hoặc bị chặn tần suất HTTP 429 | Giới hạn tối đa 4 tiến trình con song song qua `asyncio.Semaphore(4)`, giới hạn `httpx` ở 5 yêu cầu/giây (`-rl 5`), chờ lũy tiến tối đa 3 lần cho mã 429/502/504 (`2s -> 4s -> 8s`). | Hệ thống ổn định trên cấu hình RAM thấp và giảm nguy cơ bị chặn IP nút thoát Tor. |

## 3. Bốn nguyên tắc thiết kế mở rộng và khả năng thay đổi công cụ

**Mức độ cần thiết:** Do tập công cụ OSINT thường thay đổi theo nhu cầu nghiên cứu hoặc theo chính sách bảo mật của từng doanh nghiệp (bỏ công cụ ngừng duy trì, bổ sung công cụ quét mới như `nuclei` hay `dnstwist`), kiến trúc phải cho phép thay đổi cục bộ mà không sửa mã nguồn lõi.

1. **Chuẩn hóa giao tiếp bằng lớp trừu tượng `BasePlugin`:**
   - Mọi Adapter trong `adapters/` đặt trong một tệp Python riêng lẻ và triển khai 4 thành phần chuẩn:
     - `supported_target_types`: danh sách `target_type` hợp lệ (giao diện Web dựa vào trường này để tự động lọc công cụ tương thích).
     - `is_available()`: trả về trạng thái `available`, `tool_missing` hoặc `skipped_quota`.
     - `build_command(input)`: tạo mảng tham số `argv` an toàn (hoặc cấu hình HTTP API).
     - `parse_raw(raw_path)`: đọc tệp thô đã lưu SHA-256 và chuyển về danh sách thực thể chuẩn `AdapterResult`.
   - *Tác dụng:* Thêm hoặc thay thế một công cụ chỉ cần chỉnh 1 tệp trong `adapters/` và cập nhật `registry.py` (kèm 1 dòng trong `Dockerfile` nếu là công cụ CLI), **không phải sửa** `FastAPI`, `Scope Guard`, `SQLite` hay giao diện Web.

2. **Tách toàn bộ tham số vận hành ra `.env` và `config.yaml`:**
   - Các bí mật và thông số môi trường (`ADMIN_PASSWORD`, `SHODAN_API_KEY`, `SOCKS5_PROXY`, `WEBHOOK_URL`, `ALLOW_PRIVATE_IP`) đặt trong `.env`.
   - Các ngưỡng nghiệp vụ (`max_concurrency: 4`, `timeouts`, tiền tố/cổng kích hoạt mức cảnh báo `P0`) đặt trong `config.yaml`.
   - *Tác dụng:* Doanh nghiệp có thể tăng số luồng hoặc tùy biến quy tắc cảnh báo `P0` mà không cần sửa mã nguồn Python.

3. **Tách biệt tầng truy xuất dữ liệu (`storage/db.py`):**
   - Toàn bộ câu lệnh SQL được đóng gói trong `storage/db.py`. Khi doanh nghiệp cần nâng cấp từ SQLite lên PostgreSQL ở quy mô nhiều máy chủ ghi đồng thời, chỉ cần thay lớp kết nối trong `storage/` mà giữ nguyên tầng `adapters/`, `normalizer/` và `diff_engine/`.

4. **Cố định chuẩn đầu ra JSON để tích hợp hệ thống ngoài:**
   - Mọi bản ghi biến động và báo cáo JSON giữ cấu trúc trường ổn định (`timestamp_utc`, `asset_type`, `value`, `priority`, `admiralty_score`, `sha256_refs`), thuận tiện chuyển tiếp sang SIEM (Wazuh/ELK/Splunk) hoặc kênh thông báo nội bộ.

### Tập Adapter mặc định v1 (10 công cụ lõi + 1 cụm Phishing CS3 — có thể thêm/bớt linh hoạt)

> *Lưu ý: Danh sách dưới đây gồm 10 công cụ lõi khớp đặc tả Chương 4 ([04-chuong4.tex](../../deliverables/bao-cao-tong-ket/tex/04-chuong4.tex#L373-L393)) bổ sung Adapter #11 `phishing_monitor` tái sử dụng trực tiếp từ Case Study 3 để phủ đủ 3 cụm nghiệp vụ Chương 6 (EASM, Rò rỉ bí mật, Phishing thương hiệu). Nhóm hoặc doanh nghiệp có thể thay thế/bổ sung bất kỳ Adapter nào qua `BasePlugin`.*

| STT | Adapter (v1) | `target_type` | Pha thực thi | `schedule_default` | Timeout | Lưu ý xử lý riêng |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | `subfinder` | `domain` | Pha 1 (Discovery) | `true` (24/7) | 90s | Bỏ qua dòng JSONL cắt dở cuối tệp |
| 2 | `amass` | `domain` | Pha 1 (Discovery) | `false` (On-demand) | 180s | Chậm và tốn RAM; bật thủ công khi quét sâu |
| 3 | `theharvester` | `domain` | Pha 1 (Discovery) | `false` (On-demand) | 120s | Dễ gặp CAPTCHA/429; thử lại riêng từng nguồn |
| 4 | `crtsh` | `domain` | Pha 1 (Discovery) | `true` (24/7) | 30s | HTTP API Python; chờ lũy tiến khi lỗi 502/504 |
| 5 | `httpx` | `domain`, `ip` | **Pha 2 (Enrichment)** | `true` (24/7) | 60s | Nhận danh sách từ Pha 1; kiểm tra `is_live`, Security Headers, TLS, kèm kiểm tra nội bộ `SPF`/`DMARC` và `RDAP` |
| 6 | `shodan` | `ip` | **Pha 2 (Enrichment)** | `true` (24/7) | 30s | HTTP API Python; `skipped_quota` khi thiếu khóa |
| 7 | `maigret` | `username` | Độc lập | `false` (On-demand) | 120s | Điều tra vụ việc; không chạy định kỳ 24/7 (tuân thủ NĐ 13/2023) |
| 8 | `holehe` | `email` | Độc lập | `false` (On-demand) | 60s | Điều tra vụ việc; không chạy định kỳ 24/7 (tuân thủ NĐ 13/2023) |
| 9 | `gitleaks` | `repo_path` | Độc lập | `true` (24/7) | 60s | Quy ước mã thoát `0` và `1` đều hợp lệ |
| 10 | `exiftool` | `file_path` | Độc lập / Upload | `false` (On-demand) | 30s | Giới hạn dung lượng tệp đầu vào ($\le 50$ MB) |
| 11 | `phishing_monitor` | `domain` | Pha 1 (Phishing CS3) | `true` (24/7) | 180s | `dnstwist` + bộ chấm `Risk Score >= 50` + đối chiếu `RDAP` lọc `FP_MARKMONITOR` |
