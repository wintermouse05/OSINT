# 02. Đặc tả Chức năng, Giao diện, API và Cơ sở dữ liệu

[Mục lục tài liệu](README.md) · [Trước: 01. Tổng quan Kiến trúc](01-tong-quan-va-quyet-dinh-kien-truc.md) · [Tiếp theo: 03. An toàn, ROE và Mở rộng](03-an-toan-roe-va-mo-rong.md)

## 1. Sáu khu vực chức năng trên Web Dashboard

Mỗi khu vực chức năng dưới đây được tóm tắt theo mức độ ưu tiên, sau đó tách chi tiết riêng theo trình tự **tác dụng thực tế** và **hiển thị/thao tác** để tránh bảng quá rộng gây khó đọc.

| STT | Khu vực chức năng | Đường dẫn Web | Mức độ ưu tiên |
| :---: | :--- | :--- | :--- |
| 1 | Quản lý Dự án và ROE | `/projects` | Bắt buộc |
| 2 | Chạy và Theo dõi Phiên quét | `/scans/{id}` | Bắt buộc |
| 3 | Tài sản Chuẩn hóa và Thẩm định | `/scans/{id}/assets` | Bắt buộc |
| 4 | So sánh Hiệu năng Công cụ | `/scans/{id}/comparison` | Quan trọng (Chương 5) |
| 5 | Biến động $T_1 \rightarrow T_2$, KPI và Báo cáo | `/scans/{id}/diff` | Bắt buộc (cốt lõi EASM) |
| 6 | Lịch chạy định kỳ và Cảnh báo `P0` | `/projects/{id}/schedule` | Cần cho Doanh nghiệp (Chương 6) |

### 1.1. Quản lý Dự án và ROE (`/projects`)
- **Tác dụng thực tế:** Phân tách lịch sử quét theo từng mục tiêu (Case Study 1, Case Study 2, hạ tầng doanh nghiệp) và áp đặt phạm vi ROE ngay từ khâu khởi tạo để ngăn truy vấn nhầm mục tiêu bên thứ ba.
- **Hiển thị và thao tác:** Danh sách dự án kèm trạng thái hiệu lực ROE; biểu mẫu tạo dự án gồm Tên, Mã ROE (`roe_ref`), Thời hạn (`valid_from`/`valid_to`), Danh sách phạm vi (`allowed_scope`) và chế độ quét (`passive_safe`).

### 1.2. Chạy và Theo dõi Phiên quét (`/scans/{id}`)
- **Tác dụng thực tế:** Thay thế việc gõ lệnh rời rạc trên nhiều cửa sổ dòng lệnh; vận hành **Pipeline 2 pha** (Pha 1 Discovery $\rightarrow$ Pha 2 Enrichment gồm `httpx`, `shodan`, kiểm tra DNS `SPF`/`DMARC` và hạn tên miền `RDAP`) và cập nhật trạng thái thực thi thời gian thực mà không cần tải lại toàn trang.
- **Hiển thị và thao tác:** Chọn `target_type` $\rightarrow$ giao diện tự lọc Adapter tương thích (`supported_target_types`). Hỗ trợ **tải tệp PDF/DOCX trực tiếp** từ máy tính người dùng qua trình duyệt vào `storage/raw/uploads/` trên máy chạy Backend cho `exiftool` (giới hạn mặc định `50 MB` chống tràn RAM, chỉnh được trong `config.yaml`) và dán **URL Git** cho `gitleaks`. Bấm **Run Scan** $\rightarrow$ thẻ trạng thái từng công cụ tự cập nhật mỗi 2 giây qua HTMX.

### 1.3. Tài sản Chuẩn hóa và Thẩm định (`/scans/{id}/assets`)
- **Tác dụng thực tế:** Gom đầu ra không đồng nhất của nhiều công cụ về một bảng duy nhất đã khử trùng lặp, bảo toàn liên kết tới nguồn công cụ gốc và mã băm SHA-256.
- **Hiển thị và thao tác:** Bảng 7 cột (Loại, Giá trị, Nguồn phát hiện, Trạng thái sống `is_live`, Admiralty, Mức ưu tiên `P0`/`P1`/`P2`, Trạng thái duyệt + SHA-256); lọc nhanh theo `P0`/`Chờ duyệt`/`Live`; nút **Verify / Reject / Suppress (loại trừ có lý do chống báo lặp) / Resolved** (hỗ trợ duyệt hàng loạt và tự kế thừa trạng thái `verified` từ phiên trước); nút **Tải `.csv` (`UTF-8 BOM`)** mở bằng Excel.

### 1.4. So sánh Hiệu năng Công cụ (`/scans/{id}/comparison`)
- **Tác dụng thực tế:** Tự động định lượng thời gian chạy, độ phủ tổng hợp, đóng góp riêng (`unique`) và tỷ lệ trùng lặp (`overlap`) giữa các công cụ trong cùng phiên quét.
- **Hiển thị và thao tác:** Bảng chỉ số và biểu đồ đối chiếu thời lượng (ms/s), số tài sản tìm được, số tài sản đóng góp riêng và ma trận trùng lặp giữa các Adapter.

### 1.5. Biến động $T_1 \rightarrow T_2$, KPI và Báo cáo (`/scans/{id}/diff`)
- **Tác dụng thực tế:** Xác định tức thì thay đổi bề mặt tấn công giữa hai thời điểm (cổng mới mở, subdomain mới, thiếu Security Headers, TLS sắp hết hạn, thiếu `SPF`/`DMARC`, tên miền sắp hết hạn `RDAP`, tên miền Phishing mới), tổng hợp bảng KPI và kết xuất hồ sơ điều tra.
- **Hiển thị và thao tác:** Bộ chọn phiên tham chiếu (`base_scan_id`, mặc định là phiên liền trước); hiển thị 3 nhóm `NEW_ASSET`, `REMOVED_ASSET`, `STATE_CHANGED` (tự bỏ qua các mục đã `suppressed`); bảng tổng hợp chỉ số KPI (`kpi_summary.json`); xuất đầy đủ **3 định dạng `HTML`, `JSON` và `CSV`** kèm danh mục SHA-256.

### 1.6. Lịch chạy định kỳ và Cảnh báo `P0` (`/projects/{id}/schedule`)
- **Tác dụng thực tế:** Biến công cụ thao tác thủ công thành tiến trình giám sát định kỳ không cần người vận hành kích hoạt mỗi ngày, đồng thời bảo đảm kiểm tra kết nối cảnh báo trước khi vận hành.
- **Hiển thị và thao tác:** Biểu mẫu bật/tắt lịch chạy `APScheduler` (chu kỳ hằng ngày/hằng tuần, chỉ chạy nhóm Adapter có `schedule_default=true`, lưu bền trong bảng `projects`), ô cấu hình **Discord Webhook** kèm nút **`Test Webhook`** gửi tin nhắn thử ngay lập tức và liên kết xem nhật ký kiểm toán thao tác `storage/audit.log`.

## 2. Đặc tả REST API (8 API lõi và 7 API vận hành)

### 2.1. Mức độ cần thiết của thiết kế API-First và số lượng 8 API lõi

Toàn bộ giao diện Web và các kịch bản tự động hóa đều giao tiếp qua tầng REST API trả dữ liệu JSON chuẩn hóa. Thiết kế **API-First** tách biệt tầng nghiệp vụ khỏi giao diện, cho phép kiểm thử trực tiếp qua **Swagger UI (`/docs`)** — trang kiểm thử API do FastAPI tự động sinh ra từ khai báo hàm và lớp `Pydantic` trong mã nguồn Python đang chạy (bổ sung cho bộ tài liệu thiết kế `platform/docs/` dành cho con người đọc) — và cho phép thay thế Frontend trong tương lai mà không sửa Backend.

Tập **8 API lõi** khớp 1-1 với vòng đời 4 bước của một quy trình điều tra OSINT và đặc tả Chương 4 ([04-chuong4.tex](../../deliverables/bao-cao-tong-ket/tex/04-chuong4.tex#L475-L494)). Hệ thống bổ sung **7 API vận hành** phục vụ hiển thị danh sách dự án, giám sát công cụ trên máy, lập lịch định kỳ, tải tệp kiểm tra metadata (`exiftool`), duyệt hàng loạt, kiểm tra kết nối Webhook và xuất bộ chỉ số KPI (`kpi_summary.json`).

### 2.2. Bảng danh mục endpoint

| Phân nhóm | Phương thức | Đường dẫn API | Mục đích xử lý | Liên kết FR |
| :--- | :---: | :--- | :--- | :--- |
| **Lõi (8)** | `POST` | `/api/projects` | Tạo dự án mới kèm phạm vi ROE (`allowed_scope`, `roe_ref`, thời hạn) | `FR-01` |
| **Lõi (8)** | `POST` | `/api/projects/{id}/scans` | Kiểm tra ROE qua `Scope Guard` và đẩy phiên quét Pipeline 2 pha vào hàng đợi | `FR-02` |
| **Lõi (8)** | `GET` | `/api/scans/{id}` | Trả trạng thái phiên quét và nhật ký thực thi từng `tool_run` | `FR-03` |
| **Lõi (8)** | `GET` | `/api/scans/{id}/assets` | Trả danh sách tài sản chuẩn hóa đã gộp trùng, điểm Admiralty và SHA-256 | `FR-04/05` |
| **Lõi (8)** | `PATCH` | `/api/assets/{id}/review` | Cập nhật `verified` / `rejected` / `suppressed` (kèm lý do) / `resolved` (ghi `resolved_at`) | Thẩm định |
| **Lõi (8)** | `GET` | `/api/scans/{id}/comparison` | Trả chỉ số thời gian chạy, độ phủ, đóng góp riêng và tỷ lệ trùng lặp | `FR-06` |
| **Lõi (8)** | `GET` | `/api/scans/{id}/diff` | So sánh biến động giữa phiên hiện tại và `?base_scan_id=` (bỏ qua mục `suppressed`) | `FR-08` |
| **Lõi (8)** | `GET` | `/api/scans/{id}/report` | Kết xuất báo cáo `HTML`, `JSON` hoặc bảng `CSV` (`?format=html\|json\|csv`) | `FR-07` |
| **Vận hành (7)** | `GET` | `/api/projects` | Lấy danh sách toàn bộ dự án để hiển thị trang chủ | Điều hướng |
| **Vận hành (7)** | `GET` | `/api/health` | Kiểm tra máy chủ hoạt động và liệt kê công cụ sẵn có / còn thiếu (`tool_missing`) | Vận hành |
| **Vận hành (7)** | `POST` | `/api/projects/{id}/schedule` | Bật/tắt lịch quét định kỳ `APScheduler` (lưu vào `schedule_cron`/`schedule_enabled`) | Doanh nghiệp |
| **Vận hành (7)** | `POST` | `/api/projects/{id}/upload-scan` | Tải tệp PDF/DOCX/JPG ($\le 50$ MB) vào `storage/raw/uploads/<uuid>.<ext>` + SHA-256 để chạy `exiftool` | Doanh nghiệp |
| **Vận hành (7)** | `PATCH` | `/api/scans/{id}/assets/bulk-review` | Duyệt hàng loạt danh sách `asset_ids` sang `verified` / `rejected` / `suppressed` / `resolved` | Thẩm định |
| **Vận hành (7)** | `POST` | `/api/projects/{id}/test-webhook` | Gửi tin nhắn thử tới `WEBHOOK_URL` (Discord) để xác nhận kết nối cảnh báo hoạt động | Vận hành |
| **Vận hành (7)** | `GET` | `/api/projects/{id}/kpi` | Tự động tính và trả về `kpi_summary.json` (`MTTR`, `FP rate`, tỷ lệ PDF sạch) | Chương 6 / KPI |

### 2.3. Hợp đồng dữ liệu JSON mẫu cho 5 endpoint trọng yếu

**1. Khởi tạo phiên quét — `POST /api/projects/1/scans`:**

```json
// Request
{
  "target": "osint-lab-cs2.tech",
  "target_type": "domain",
  "tools": ["subfinder", "crtsh", "httpx"]
}

// Response (HTTP 202 Accepted)
{
  "scan_id": 2,
  "project_id": 1,
  "status": "QUEUED",
  "accepted_tools": ["subfinder", "crtsh", "httpx"],
  "rejected_tools": [],
  "started_at_utc": "2026-12-31T04:15:00Z"
}
```

**2. Truy vấn tài sản chuẩn hóa — `GET /api/scans/2/assets?priority=P0`:**

```json
{
  "scan_id": 2,
  "total": 1,
  "items": [
    {
      "id": 42,
      "asset_type": "service",
      "value": "203.0.113.10:8080/tcp",
      "is_live": true,
      "admiralty_score": "A1",
      "priority": "P0",
      "review_status": "unverified",
      "sources": ["httpx", "shodan"],
      "sha256_refs": ["9f86d081884c..."]
    }
  ]
}
```

**3. So sánh biến động — `GET /api/scans/2/diff?base_scan_id=1`:**

```json
{
  "project_id": 1,
  "base_scan_id": 1,
  "current_scan_id": 2,
  "summary": { "new_asset": 1, "removed_asset": 0, "state_changed": 1, "p0_count": 1 },
  "events": [
    {
      "event_type": "NEW_ASSET",
      "priority": "P0",
      "asset_type": "service",
      "value": "203.0.113.10:8080/tcp",
      "reason": "Cổng giám sát bất thường mới xuất hiện"
    }
  ]
}
```

**4. Kiểm tra tình trạng công cụ — `GET /api/health`:**

```json
{
  "status": "ok",
  "db_engine": "sqlite",
  "tools": {
    "subfinder": "available",
    "httpx": "available",
    "shodan": "skipped_quota",
    "amass": "tool_missing"
  }
}
```

**5. Tổng hợp chỉ số KPI tự động — `GET /api/projects/1/kpi` (`kpi_summary.json`):**

```json
{
  "project_id": 1,
  "generated_at_utc": "2026-12-31T08:00:00Z",
  "kpi_01_mttd_minutes": 11.5,
  "kpi_02_mttr_minutes": 32.5,
  "kpi_03_false_positive_rate_pct": 16.7,
  "kpi_04_coverage_pct": 96.0,
  "kpi_05_avg_overlap_pct": 42.3,
  "kpi_06_clean_docs_rate_pct": 90.0,
  "kpi_07_high_risk_sla_pct": 100.0,
  "notes": {
    "kpi_01_basis": "ct_log_and_git_timestamps",
    "kpi_04_known_assets_count": 25
  }
}
```

### 2.4. Sơ đồ tuần tự luồng xử lý một phiên quét (Pipeline 2 pha)

```mermaid
sequenceDiagram
    autonumber
    participant U as Web UI / Client
    participant A as FastAPI + Scope Guard
    participant R as Async Runner (Pipeline 2 pha)
    participant P as Adapters + Raw Store
    participant D as SQLite (6 bảng) + Diff & KPI

    U->>A: POST /api/projects/1/scans
    A->>A: Kiểm tra Pydantic + ROE (6 target_type)
    alt Ngoài phạm vi ROE hoặc chứa ký tự shell
        A-->>U: HTTP 403 Forbidden (không tạo tiến trình con)
    else Hợp lệ
        A-->>U: HTTP 202 Accepted (QUEUED)
        A->>R: Đẩy tác vụ nền (asyncio.create_task)
        Note over R,P: PHA 1 (Discovery): subfinder, amass, crtsh, theharvester, phishing_monitor
        R->>P: Thực thi Pha 1 song song (Semaphore 4, shell=False)
        P->>D: Lưu raw/ + SHA-256 -> gộp danh sách subdomain/IP mới
        Note over R,P: PHA 2 (Enrichment): đẩy danh sách Pha 1 vào httpx (Headers/TLS) & shodan
        R->>P: Thực thi Pha 2 trên tập thực thể vừa thu từ Pha 1
        P->>D: Lưu raw/ + SHA-256 -> UPSERT assets + asset_sources
        R->>D: So sánh S_t và S_{t-1} -> gán P0/P1/P2 + cập nhật KPI
        U->>A: GET /api/scans/{id} (HTMX mỗi 2 giây)
        A-->>U: Trả trạng thái COMPLETED / PARTIAL_SUCCESS
    end
```

## 3. Lược đồ cơ sở dữ liệu SQLite (6 bảng)

### 3.1. Mức độ cần thiết của cấu trúc tách bảng

So với việc lưu tệp JSON phẳng, lược đồ SQLite 6 bảng giải quyết hai yêu cầu kỹ thuật cốt lõi: (1) bảo đảm lịch sử các phiên quét $T_1, T_2, \dots$ không ghi đè lẫn nhau; (2) tách biệt thực thể gộp trùng (`assets`) khỏi bản ghi nguồn công cụ (`asset_sources`) theo quan hệ nhiều-nhiều để vừa hiển thị gọn gàng vừa tính chính xác chỉ số đóng góp riêng và tính độc lập của Admiralty Code.

### 3.2. Đặc tả 6 bảng và 4 chỉ mục kết hợp

| Tên bảng | Khóa chính / Khóa ngoại | Các cột dữ liệu chính | Mục đích lưu trữ |
| :--- | :--- | :--- | :--- |
| `projects` | PK `id` | `name`, `allowed_scope`, `roe_ref`, `valid_from`, `valid_to`, `scan_mode`, `schedule_cron`, `schedule_enabled`, `known_assets_count`, `created_at` | Lưu dự án, ranh giới ROE động, lịch quét định kỳ và số tài sản đối chứng (tùy chọn tính `KPI-04`). |
| `scans` | PK `id`, FK `project_id` | `status`, `tools_selected`, `started_at`, `finished_at` | Ghi nhận từng chu kỳ quét (`PENDING`, `QUEUED`, `RUNNING`, `NORMALIZING`, `COMPLETED`, `PARTIAL_SUCCESS`, `FAILED`). |
| `tool_runs` | PK `id`, FK `scan_id` | `tool_name`, `exit_code`, `duration_ms`, `status`, `error_msg` | Lưu nhật ký chạy độc lập của từng Adapter (`completed`, `partial_timeout`, `skipped_quota`, `tool_missing`, `failed`). |
| `raw_results` | PK `id`, FK `tool_run_id` | `raw_path`, `sha256`, `file_size`, `captured_at` | Lưu vị trí tệp thô nguyên bản trên ổ đĩa và mã băm SHA-256 kiểm chứng toàn vẹn. |
| `assets` | PK `id`, FK `scan_id` | `asset_type`, `value` (UQ cùng `scan_id`, `asset_type`), `is_live`, `admiralty_score`, `priority`, `review_status`, `review_note`, `detected_at`, `resolved_at` | Lưu thực thể đã chuẩn hóa, trạng thái sống, điểm Admiralty, mức ưu tiên (`P0`/`P1`/`P2`), lý do duyệt/loại trừ (`review_note`) và mốc phát hiện/khắc phục (`detected_at`, `resolved_at` phục vụ đo `MTTR`). |
| `asset_sources` | PK `id`, FK `asset_id`, FK `tool_run_id` | `discovered_at`, `raw_snippet` | Ghi nhận từng công cụ đã phát hiện tài sản để truy vết nguồn và tính trùng lặp. |

**Bốn chỉ mục kết hợp (Composite Index) phục vụ truy vấn nhanh:**
1. `idx_assets_scan_type_val`: Tăng tốc kiểm tra trùng lặp `UPSERT` và phép trừ tập hợp khi chạy `Diff Engine`.
2. `idx_assets_review_score`: Hỗ trợ lọc nhanh theo `review_status` và `admiralty_score` trên màn hình `Assets`.
3. `idx_asset_sources_tool`: Tăng tốc thống kê độ phủ riêng và ma trận trùng lặp tại endpoint `/comparison`.
4. `idx_scans_project_started`: Sắp xếp lịch sử chu kỳ quét theo thời gian để tự động xác định phiên liền trước $S_{t-1}$.

## 4. Đặc tả thuật toán so sánh biến động (`Diff Engine`)

Gọi $A(S_{t-1})$ là tập thực thể chuẩn hóa ở phiên tham chiếu (`base_scan_id`, mặc định là phiên hoàn tất liền trước) và $A(S_t)$ là tập thực thể ở phiên hiện tại. Mỗi thực thể được định danh bằng khóa `(asset_type, value)`. Thuật toán tách ba tập biến động:

1. **`NEW_ASSET` ($\Delta^+ = A(S_t) \setminus A(S_{t-1})$):** Tài sản mới xuất hiện.
2. **`REMOVED_ASSET` ($\Delta^- = A(S_{t-1}) \setminus A(S_t)$):** Tài sản không còn ghi nhận ở phiên mới (đóng cổng hoặc thu hồi bản ghi).
3. **`STATE_CHANGED`:** Thực thể thuộc $A(S_t) \cap A(S_{t-1})$ nhưng thay đổi thuộc tính `is_live` hoặc `HTTP header`.

**Quy tắc gán mức ưu tiên (`P0` / `P1` / `P2`):** Toàn bộ điều kiện kích hoạt, hành động tương ứng (Discord Webhook / Dashboard / Kiểm kê), căn cứ chuẩn quốc tế (NIST SP 800-61, OWASP ASVS, Let's Encrypt), quy tắc `Admiralty Code`, ngưỡng `Risk Score >= 50` (CS3) và công thức 7 chỉ số `KPI` được quy định tập trung duy nhất tại [05-cham-diem-va-kpi.md](05-cham-diem-va-kpi.md) và cấu hình động qua `platform/config.yaml`.
